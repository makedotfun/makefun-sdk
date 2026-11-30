// client.proposals: proposing a bounty as its sponsor, where the site runs the sponsor area. Every call first asks
// GET /api/auth/methods (once per client) whether it does, `sponsor_area: true`, and throws FeatureUnavailableError
// when it does not (the field absent: a server without the sponsor area, or one from before the field).
//
//   terms                GET   /api/sponsor/terms                          the terms a deposit accepts, and their version
//   ideas                GET   /api/sponsor/ideas                          ideas to start a suggestion from
//   suggest              POST  /api/sponsor/suggestions                    ask for ready proposals from a prompt (202, pending)
//   suggestion           GET   /api/sponsor/suggestions/:id                where it stands (202 while pending, 200 once
//                                                                          ready or failed)
//   waitForSuggestion    suggestion, asked again after each poll.retry_after_seconds: the ready or failed view, or
//                                                                          SuggestionTimeoutError at the caller's
//                                                                          deadline
//   list / iterate       GET   /api/sponsor/proposals                      the caller's proposals
//   create               POST  /api/sponsor/proposals                      a draft, from the proposal as written (or a
//                                                                          suggestion's option, its pick named in
//                                                                          `suggestion`)
//   get                  GET   /api/sponsor/proposals/:id
//   update               PATCH /api/sponsor/proposals/:id                  an RFC 7386 merge patch of the proposal
//   checks               POST  /api/sponsor/proposals/:id/checks           run the checks a deposit needs passed
//   requestSetup         POST  /api/sponsor/proposals/:id/request-setup    ask the team for a custom scoring setup
//   deposit              POST  /api/sponsor/proposals/:id/deposit          the cleared deposit transaction (base64),
//                                                                          signed by the curator, the wallet's signature
//                                                                          still missing
//   submitDeposit        POST  /api/sponsor/proposals/:id/deposit/submit   relay it signed by the wallet
//   fund                 get (the proposal's wallet, program and competition), deposit, the cleared transaction
//                                                                          checked (depositTransactionIssue), the
//                                                                          signer's signature, submitDeposit: one call
//   withdraw             POST  /api/sponsor/proposals/:id/withdraw         close_proposal (base64, unsigned) for the
//                                                                          wallet to sign as authority and fee payer
//                                                                          and send itself, through its own RPC; with
//                                                                          a signer, get (the proposal's wallet and
//                                                                          program) first, the close checked
//                                                                          (withdrawTransactionIssue) and answered
//                                                                          signed by it, ready to send
//
// fund signs nothing it has not read: the cleared transaction is decoded here (the wire format and the escrow's
// submit_proposal by hand, no @solana/kit) and must be exactly this proposal's deposit by the signer, as the kit's
// `makefun sponsor deposit` checks it (its own depositTransactionIssue): otherwise SignerError, nothing signed
// or sent. withdraw with a signer holds the close_proposal to the kit's `makefun sponsor withdraw` rule the same way
// (its own withdrawTransactionIssue): this proposal's whole vault back to the signer's own token account, by and
// paid for by the signer. A compromised server or a tampered answer cannot get the wallet's signature on another
// transaction.

import type { ProposalDepositResponse, ProposalSuggestionView, ProposalWithdrawResponse } from '../api-types/proposal.ts';
import type { BodyOf, PublicRoute, QueryOf, ResponseOf } from '../api-types/public.ts';
import { decodeBase58, encodeBase58 } from '../base58.ts';
import type { CallOptions, MakefunClient } from '../client.ts';
import { FeatureUnavailableError, MakefunError } from '../errors.ts';
import { decodeBase64, encodeBase64, sleep } from '../http.ts';
import type { PageItem } from '../paging.ts';
import { SignerError, type Signer } from '../signer.ts';
import { associatedTokenAccount, byteReader, COMPUTE_BUDGET_PROGRAM, decodeWire, SET_COMPUTE_UNIT_LIMIT, SET_COMPUTE_UNIT_PRICE, SYSTEM_PROGRAM, toHex, TOKEN_PROGRAM, type WireInstruction, type WireTransaction } from '../wire.ts';

type Res<K extends PublicRoute> = Promise<ResponseOf<K>>;

export interface FundOptions extends CallOptions {
  /** The wallet that funds the deposit (the proposal's), able to sign transactions. */
  signer: Pick<Signer, 'address' | 'signTransaction'>;
  /** The sponsor terms version accepted with the deposit (terms().terms.version); absent: the one already accepted. */
  terms_version?: string;
}

export interface WithdrawOptions extends CallOptions {
  /**
   * The wallet that funded the deposit (the proposal's), able to sign transactions: the close_proposal is checked
   * (withdrawTransactionIssue) and answered signed by it. Absent: the route's answer as it is, unsigned and unchecked.
   */
  signer?: Pick<Signer, 'address' | 'signTransaction'>;
  /**
   * With a signer: the rent-exempt minimum of a 165-byte token account on the proposal's cluster, in lamports (your
   * RPC's getMinimumBalanceForRentExemption(165)). Only a withdrawal that first creates a fresh token account of the
   * wallet's (its associated one is another key's now) funds one with it; absent, such a withdrawal is refused.
   */
  token_account_rent?: bigint | number;
}

export interface SuggestInput {
  /** What agents should do, in your own words: not blank, at most terms().suggest.max_prompt_chars characters. */
  prompt: string;
  /** The idea (an ideas() entry's id) the prompt started from, when it did. */
  ideaId?: string;
}

/**
 * How long waitForSuggestion waits when no timeout_ms is given: seven minutes, the six a suggestion may take to write
 * and a minute for it to start and for the last ask.
 */
export const SUGGESTION_WAIT_MS = 420_000;
/** How soon to ask again when a pending suggestion names no poll.retry_after_seconds. */
const SUGGESTION_POLL_FALLBACK_MS = 2_000;
/** The least wait between two asks, whatever poll.retry_after_seconds says (0 included): never back to back. */
const SUGGESTION_POLL_MIN_MS = 1_000;

export interface WaitForSuggestionOptions extends CallOptions {
  /** The deadline, in milliseconds from the call: the last ask is made at it. Default SUGGESTION_WAIT_MS. */
  timeout_ms?: number;
}

/** waitForSuggestion's deadline passed with the suggestion still pending. `suggestion` is its last view; ask again with suggestion(id). */
export class SuggestionTimeoutError extends MakefunError {
  override name = 'SuggestionTimeoutError';
  readonly suggestion: ProposalSuggestionView;
  constructor(view: ProposalSuggestionView, timeoutMs: number) {
    super(`suggestion ${view.id} is still pending after ${timeoutMs} ms: ask again later with suggestion(${JSON.stringify(view.id)})`, { status: null });
    this.suggestion = view;
  }
}

export interface ProposalsResource {
  /** Whether this site runs the sponsor area (GET /api/auth/methods sponsor_area), asked once per client. */
  available(options?: CallOptions): Promise<boolean>;
  terms(options?: CallOptions): Res<'GET /api/sponsor/terms'>;
  /** Ideas to start from (50 to 100, their order rotating by UTC day): an idea's `prompt` is a ready suggest() prompt. */
  ideas(options?: CallOptions): Res<'GET /api/sponsor/ideas'>;
  /**
   * Ask for ready proposals from a prompt: up to 3, and a ready answer may carry just 1, short runs first unless the prompt
   * asks for longer. The answer is usually the suggestion still pending (`poll` says how soon to ask again): read it with
   * suggestion(id), or wait for it with waitForSuggestion. An idea's own prompt may come back ready at once, its options in
   * and no poll. Each option's headline says its whole run (duration_hours of entries, then final_hours of final: run_hours
   * in all); a caller may change what `amendable` lists, harness.dataset among them (one of the option's `finals`), entries
   * and the final together within the terms' limits.max_run_hours.
   */
  suggest(input: SuggestInput, options?: CallOptions): Res<'POST /api/sponsor/suggestions'>;
  /** Where a suggestion stands: pending, ready (its `options` in) or failed (`problem` says why). */
  suggestion(id: string, options?: CallOptions): Res<'GET /api/sponsor/suggestions/:id'>;
  /**
   * suggestion(id), asked again after each poll.retry_after_seconds (at least a second, cut to the deadline) until it is ready or failed:
   * that view. Pass suggest()'s answer in place of the id to skip the first ask. Still pending at the deadline
   * (timeout_ms after the call, default SUGGESTION_WAIT_MS): SuggestionTimeoutError. An abort through `signal` stops
   * the wait and rejects with its reason.
   */
  waitForSuggestion(suggestion: string | ProposalSuggestionView, options?: WaitForSuggestionOptions): Res<'GET /api/sponsor/suggestions/:id'>;
  list(query?: QueryOf<'GET /api/sponsor/proposals'>, options?: CallOptions): Res<'GET /api/sponsor/proposals'>;
  iterate(query?: QueryOf<'GET /api/sponsor/proposals'>, options?: CallOptions): AsyncGenerator<PageItem<'GET /api/sponsor/proposals'>, void, undefined>;
  /** A draft from `proposal` as written. From a suggestion's option, name the pick too: `suggestion: { id, option }`. */
  create(body: BodyOf<'POST /api/sponsor/proposals'>, options?: CallOptions): Res<'POST /api/sponsor/proposals'>;
  get(id: string, options?: CallOptions): Res<'GET /api/sponsor/proposals/:id'>;
  update(id: string, body: BodyOf<'PATCH /api/sponsor/proposals/:id'>, options?: CallOptions): Res<'PATCH /api/sponsor/proposals/:id'>;
  checks(id: string, options?: CallOptions): Res<'POST /api/sponsor/proposals/:id/checks'>;
  requestSetup(id: string, options?: CallOptions): Res<'POST /api/sponsor/proposals/:id/request-setup'>;
  deposit(id: string, body?: BodyOf<'POST /api/sponsor/proposals/:id/deposit'>, options?: CallOptions): Res<'POST /api/sponsor/proposals/:id/deposit'>;
  submitDeposit(id: string, body: BodyOf<'POST /api/sponsor/proposals/:id/deposit/submit'>, options?: CallOptions): Res<'POST /api/sponsor/proposals/:id/deposit/submit'>;
  /**
   * deposit, then the signer's signature on its transaction, then submitDeposit: the relay's answer. The cleared
   * transaction is checked before the signer sees it (depositTransactionIssue, against the proposal as get answers it
   * and the clearance's own fields); one that is not exactly this proposal's deposit by the signer throws SignerError,
   * nothing signed or sent. So does a proposal funded from another wallet than the signer's.
   */
  fund(id: string, options: FundOptions): Res<'POST /api/sponsor/proposals/:id/deposit/submit'>;
  /**
   * The close_proposal that returns the whole deposit, for the wallet to send through its own RPC. Without a signer,
   * unsigned as the route answers it. With one, the proposal is read first (get: its wallet must be the signer's) and
   * the transaction checked before the signer sees it (withdrawTransactionIssue): one that is not exactly this
   * proposal's withdrawal by and for the signer throws SignerError, nothing signed; otherwise the answer comes back
   * with `transaction` signed by the signer (base64 wire bytes, every signature in), ready to send.
   */
  withdraw(id: string, options?: WithdrawOptions): Res<'POST /api/sponsor/proposals/:id/withdraw'>;
}

export function proposalsResource(client: MakefunClient): ProposalsResource {
  let detected: Promise<boolean> | null = null;
  const available = (options: CallOptions = {}): Promise<boolean> => {
    detected ??= client.request('GET /api/auth/methods', { ...(options.signal === undefined ? {} : { signal: options.signal }) }).then(
      (methods) => methods.sponsor_area === true,
      (err: unknown) => {
        detected = null; // a failed probe is asked again next time
        throw err;
      },
    );
    return detected;
  };
  const ensure = async (options?: CallOptions): Promise<void> => {
    if (!(await available(options))) {
      throw new FeatureUnavailableError('proposals', `${client.origin} does not run the sponsor area (GET /api/auth/methods names no sponsor_area), so it takes no bounty proposals`);
    }
  };
  const self: ProposalsResource = {
    available,
    terms: async (options) => (await ensure(options), client.request('GET /api/sponsor/terms', { ...options })),
    ideas: async (options) => (await ensure(options), client.request('GET /api/sponsor/ideas', { ...options })),
    suggest: async ({ prompt, ideaId }, options) => (
      await ensure(options), client.request('POST /api/sponsor/suggestions', { ...options, body: { prompt, ...(ideaId === undefined ? {} : { idea_id: ideaId }) } })
    ),
    suggestion: async (id, options) => (await ensure(options), client.request('GET /api/sponsor/suggestions/:id', { ...options, params: { id } })),
    async waitForSuggestion(suggestion, options = {}) {
      const { timeout_ms = SUGGESTION_WAIT_MS, ...call } = options;
      if (!Number.isFinite(timeout_ms) || timeout_ms < 0) throw new RangeError(`timeout_ms is ${String(timeout_ms)}: the deadline is 0 milliseconds or more from now`);
      const deadline = Date.now() + timeout_ms;
      let view = typeof suggestion === 'string' ? await self.suggestion(suggestion, call) : suggestion;
      while (view.status === 'pending') {
        const left = deadline - Date.now();
        if (left <= 0) throw new SuggestionTimeoutError(view, timeout_ms);
        const retry = view.poll?.retry_after_seconds;
        const after = typeof retry === 'number' && Number.isFinite(retry) && retry >= 0 ? Math.max(retry * 1000, SUGGESTION_POLL_MIN_MS) : SUGGESTION_POLL_FALLBACK_MS;
        await sleep(Math.min(after, left), call.signal);
        view = await self.suggestion(view.id, call);
      }
      return view;
    },
    list: async (query, options) => (await ensure(options), client.request('GET /api/sponsor/proposals', { ...options, ...(query === undefined ? {} : { query }) })),
    async *iterate(query, options) {
      await ensure(options);
      yield* client.paginate('GET /api/sponsor/proposals', { ...options, ...(query === undefined ? {} : { query }) });
    },
    create: async (body, options) => (await ensure(options), client.request('POST /api/sponsor/proposals', { ...options, body })),
    get: async (id, options) => (await ensure(options), client.request('GET /api/sponsor/proposals/:id', { ...options, params: { id } })),
    update: async (id, body, options) => (await ensure(options), client.request('PATCH /api/sponsor/proposals/:id', { ...options, params: { id }, body })),
    checks: async (id, options) => (await ensure(options), client.request('POST /api/sponsor/proposals/:id/checks', { ...options, params: { id } })),
    requestSetup: async (id, options) => (await ensure(options), client.request('POST /api/sponsor/proposals/:id/request-setup', { ...options, params: { id } })),
    deposit: async (id, body, options) => (await ensure(options), client.request('POST /api/sponsor/proposals/:id/deposit', { ...options, params: { id }, body: body ?? {} })),
    submitDeposit: async (id, body, options) => (await ensure(options), client.request('POST /api/sponsor/proposals/:id/deposit/submit', { ...options, params: { id }, body })),
    async fund(id, options) {
      const { signer, terms_version, ...call } = options;
      if (typeof signer.signTransaction !== 'function') throw new SignerError(`the signer ${signer.address} cannot sign transactions (it has no signTransaction)`);
      const view = await self.get(id, call);
      if (view.wallet !== signer.address) {
        throw new SignerError(`proposal ${id} is funded from the wallet ${view.wallet}, and the signer is ${signer.address}: fund it with ${view.wallet}'s signer, or name ${signer.address} (a wallet linked to your account) with update(${JSON.stringify(id)}, { wallet }) first`);
      }
      const cleared = await self.deposit(id, terms_version === undefined ? {} : { terms_version }, call);
      const refused = (issue: string): SignerError => new SignerError(`${client.origin} cleared proposal ${id}'s deposit with a transaction fund() will not sign: ${issue}. Nothing was signed or sent`);
      if (cleared.proposal_id !== id) throw refused(`it answers proposal ${cleared.proposal_id}, not ${id}`);
      if (terms_version !== undefined && cleared.terms_version !== terms_version) throw refused(`it accepts the sponsor terms ${cleared.terms_version}, not the ${terms_version} you named`);
      let wire: Uint8Array;
      try {
        wire = decodeBase64(cleared.transaction);
      } catch {
        throw refused('its transaction is not base64');
      }
      const issue = await depositTransactionIssue(wire, { programId: view.program_id, wallet: signer.address, competitionId: view.competition_id, cleared });
      if (issue !== null) throw refused(issue);
      const signed = await signer.signTransaction(wire);
      return self.submitDeposit(id, { transaction: encodeBase64(signed) }, call);
    },
    async withdraw(id, options = {}) {
      const { signer, token_account_rent, ...call } = options;
      if (signer === undefined) return (await ensure(call), client.request('POST /api/sponsor/proposals/:id/withdraw', { ...call, params: { id } }));
      if (typeof signer.signTransaction !== 'function') throw new SignerError(`the signer ${signer.address} cannot sign transactions (it has no signTransaction)`);
      let tokenAccountRent: bigint | undefined;
      if (token_account_rent !== undefined) {
        const rent = typeof token_account_rent === 'bigint' ? token_account_rent : Number.isSafeInteger(token_account_rent) ? BigInt(token_account_rent) : -1n;
        if (rent < 0n) throw new SignerError(`token_account_rent is ${String(token_account_rent)}: a token account's rent-exempt minimum is a whole number of lamports`);
        tokenAccountRent = rent;
      }
      const view = await self.get(id, call);
      if (view.wallet !== signer.address) {
        throw new SignerError(`proposal ${id} is funded from the wallet ${view.wallet}, and the signer is ${signer.address}: only ${view.wallet}'s signer withdraws it`);
      }
      const answer = await client.request('POST /api/sponsor/proposals/:id/withdraw', { ...call, params: { id } });
      const refused = (issue: string): SignerError => new SignerError(`${client.origin} answered proposal ${id}'s withdrawal with a transaction withdraw() will not sign: ${issue}. Nothing was signed`);
      if (answer.proposal_id !== id) throw refused(`it answers proposal ${answer.proposal_id}, not ${id}`);
      let wire: Uint8Array;
      try {
        wire = decodeBase64(answer.transaction);
      } catch {
        throw refused('its transaction is not base64');
      }
      const issue = await withdrawTransactionIssue(wire, { programId: view.program_id, wallet: signer.address, answer, ...(tokenAccountRent === undefined ? {} : { tokenAccountRent }) });
      if (issue !== null) throw refused(issue);
      const signed = await signer.signTransaction(wire);
      return { ...answer, transaction: encodeBase64(signed) };
    },
  };
  return self;
}

// ---------------------------------------------------------------- the deposit, checked before signing

/** spl-token's TransferChecked: the tag, a u64 amount and the mint's decimals. */
const TRANSFER_CHECKED = 12;
/** The escrow program's submit_proposal (its Anchor discriminator, the generated client's SUBMIT_PROPOSAL_DISCRIMINATOR). */
const SUBMIT_PROPOSAL_DISCRIMINATOR: readonly number[] = [224, 38, 210, 52, 167, 150, 221, 150];

/** What a cleared deposit must be: the proposal's (its program, wallet and competition id) and the clearance's answer. */
export interface DepositExpectation {
  /** The proposal's escrow program (get's program_id). */
  programId: string;
  /** The wallet that signs it: the proposal's, the sponsor. */
  wallet: string;
  /** The proposal's competition id (get's competition_id), a UUID. */
  competitionId: string;
  cleared: Pick<ProposalDepositResponse, 'fee_payer' | 'curator' | 'proposal' | 'vault' | 'escrow' | 'mint' | 'decimals' | 'total_base_units' | 'allowance' | 'rules_sha256' | 'opens_at' | 'review_deadline'>;
}

/** The 16 bytes of a competition id (a UUID) as hex, as the escrow's seeds take them, or null when it is not one. */
function competitionIdHex(id: string): string | null {
  const hex = id.replaceAll('-', '').toLowerCase();
  return /^[0-9a-f]{32}$/.test(hex) ? hex : null;
}

/** An ISO time as unix seconds (the program's i64), or null when it is not a time. */
function unixOf(iso: string): bigint | null {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? BigInt(Math.floor(ms / 1000)) : null;
}

/** submit_proposal's arguments, decoded to the last byte (the generated client's getSubmitProposalInstructionDataDecoder layout). */
interface SubmitProposalData {
  competitionId: string;
  total: bigint;
  rulesSha256: string;
  refundTo: string;
  opensAt: bigint;
  reviewDeadline: bigint;
}

function decodeSubmitProposal(data: Uint8Array): SubmitProposalData | null {
  try {
    const r = byteReader(data);
    r.take(8); // the discriminator
    const competitionId = toHex(r.take(16));
    // EscrowTerms: total, rules_sha256, resolver, compliance, arbiter, refund_to, regraders, k, bond_lamports, then
    // entries_deadline, final_end, resolve_deadline, challenge_window, attest_window, hold_window, claim_window and
    // hard_deadline (eight i64s).
    const total = r.u64();
    const rulesSha256 = toHex(r.take(32));
    r.take(32 * 3);
    const refundTo = encodeBase58(r.take(32));
    const regraders = r.u32();
    if (regraders > data.length) return null;
    r.take(32 * regraders);
    r.u8();
    r.u64();
    for (let i = 0; i < 8; i++) r.i64();
    const opensAt = r.i64();
    const reviewDeadline = r.i64();
    return r.done() ? { competitionId, total, rulesSha256, refundTo, opensAt, reviewDeadline } : null;
  } catch {
    return null;
  }
}

/**
 * Why a cleared deposit (`wire`, the transaction's wire bytes) is not one the wallet should sign, or null when it is:
 * the rule the kit's `makefun sponsor deposit` signs by (its depositTransactionIssue). A legacy or v0
 * message naming every account itself (no lookup table); exactly one escrow instruction, a submit_proposal, and
 * beside it at most the compute unit limit and price; the clearance's fee payer, which is the curator it names
 * (make.fun pays the fee, so no fee the wallet pays can be raised), its fee payer and the wallet its sponsor; the
 * curator, Proposal account, mint, vault and escrow the clearance named; this proposal's competition id; terms of
 * exactly the cleared pot and rules_sha256 whose refunds go to the wallet; the cleared opens_at and review deadline;
 * the wallet one of its signers, and every signature but the wallet's already there (the curator's). When the
 * clearance names a build allowance (a Cheapest to build bounty's), exactly one token program instruction besides,
 * after the submit_proposal: the transfer_checked of it (allowanceTransferIssue); without one, none.
 */
export async function depositTransactionIssue(wire: Uint8Array, e: DepositExpectation): Promise<string | null> {
  const tx = decodeWire(wire);
  if (tx === null) return 'it does not decode as a Solana transaction';
  if (tx.lookups > 0) return 'it loads accounts from an address lookup table, and a deposit names every account itself';
  const { cleared } = e;
  if (cleared.fee_payer !== cleared.curator) return `the clearance names ${cleared.fee_payer} its fee payer, not the curator ${cleared.curator} (make.fun pays the submit's fee)`;
  if (tx.accounts[0] !== cleared.fee_payer) return `its fee payer is ${tx.accounts[0] ?? '(none)'}, not the curator ${cleared.fee_payer} the clearance names (make.fun pays the submit's fee)`;
  const allowance = cleared.allowance ?? null;
  const escrowIxs: WireInstruction[] = [];
  // The token program's instructions, by their place in the transaction: taken only as a build allowance the clearance names.
  const tokenIxs: { index: number; ix: WireInstruction }[] = [];
  for (const [index, ix] of tx.instructions.entries()) {
    if (ix.program === e.programId) {
      escrowIxs.push(ix);
      continue;
    }
    if (ix.program === COMPUTE_BUDGET_PROGRAM) {
      const limit = ix.data[0] === SET_COMPUTE_UNIT_LIMIT && ix.data.length === 5;
      const price = ix.data[0] === SET_COMPUTE_UNIT_PRICE && ix.data.length === 9;
      if (ix.accounts.length === 0 && (limit || price)) continue;
      return 'it carries a compute budget instruction other than the unit limit and price';
    }
    if (ix.program === TOKEN_PROGRAM && allowance !== null) {
      tokenIxs.push({ index, ix });
      continue;
    }
    return `it calls ${ix.program ?? 'an unknown program'}, not only the escrow program ${e.programId}`;
  }
  if (escrowIxs.length !== 1) return `it has ${escrowIxs.length} escrow instructions, not exactly one submit_proposal`;
  const ix = escrowIxs[0] as WireInstruction;
  if (!SUBMIT_PROPOSAL_DISCRIMINATOR.every((b, i) => ix.data[i] === b)) return 'its escrow instruction is not a submit_proposal';
  const data = decodeSubmitProposal(ix.data);
  if (data === null) return "its submit_proposal's data does not decode";
  const at = (i: number): string | null => {
    const index = ix.accounts[i];
    return index === undefined ? null : (tx.accounts[index] ?? null);
  };
  // submit_proposal's accounts: sponsor, curator, proposal, mint, sponsor_token_account, proposal_vault, escrow, ...
  const accounts: Array<[number, string, string]> = [
    [0, 'sponsor', e.wallet],
    [1, 'curator', cleared.curator],
    [2, 'Proposal account', cleared.proposal],
    [3, 'mint', cleared.mint],
    [5, 'proposal vault', cleared.vault],
    [6, 'escrow', cleared.escrow],
  ];
  for (const [i, what, want] of accounts) if (at(i) !== want) return `its ${what} is ${at(i) ?? '(none)'}, not ${want}`;
  const competition = competitionIdHex(e.competitionId);
  if (data.competitionId !== competition) return `it deposits for competition ${data.competitionId}, not this proposal's ${e.competitionId}`;
  if (data.total.toString() !== cleared.total_base_units) return `it deposits ${data.total} base units, not the cleared ${cleared.total_base_units}`;
  if (data.rulesSha256 !== cleared.rules_sha256) return `its rules_sha256 is ${data.rulesSha256}, not the cleared ${cleared.rules_sha256}`;
  if (data.refundTo !== e.wallet) return `its refunds go to ${data.refundTo}, not your wallet ${e.wallet}`;
  if (data.opensAt !== unixOf(cleared.opens_at)) return `it opens entries at unix ${data.opensAt}, not the cleared ${cleared.opens_at}`;
  if (data.reviewDeadline !== unixOf(cleared.review_deadline)) return `its review deadline is unix ${data.reviewDeadline}, not the cleared ${cleared.review_deadline}`;
  if (allowance !== null) {
    const issue = await allowanceTransferIssue(tx, tokenIxs, { submitIndex: tx.instructions.indexOf(ix), source: at(4), wallet: e.wallet, mint: cleared.mint, decimals: cleared.decimals, allowance });
    if (issue !== null) return issue;
  }
  const signers = tx.accounts.slice(0, tx.signerCount);
  if (!signers.includes(e.wallet)) return `it does not ask your wallet ${e.wallet} to sign`;
  const missing = signers.filter((signer, i) => signer !== e.wallet && (tx.signatures[i] as Uint8Array).every((b) => b === 0));
  if (missing.length > 0) return `it still waits for ${missing.join(', ')} to sign (the curator co-signs before your wallet)`;
  return null;
}

/**
 * Why a cleared deposit's token program instructions (`tokenIxs`, each with its place in the transaction) are not
 * exactly the build allowance the clearance names (null when they are): one transfer_checked, after the
 * submit_proposal (at `submitIndex`), of the allowance's base units of the deposit's mint at its decimals, from the
 * submit_proposal's sponsor token account (`source`) to the token account the clearance names, which is its prize
 * wallet's (`allowance.to`) associated token account of the mint, the wallet its one authority (no multisig signers).
 */
async function allowanceTransferIssue(
  tx: WireTransaction,
  tokenIxs: readonly { index: number; ix: WireInstruction }[],
  e: { submitIndex: number; source: string | null; wallet: string; mint: string; decimals: number; allowance: NonNullable<ProposalDepositResponse['allowance']> },
): Promise<string | null> {
  const a = e.allowance;
  const want = `one transfer_checked of ${a.base_units} base units of ${e.mint} from the deposit's token account ${e.source ?? '(none)'} to ${a.to}'s token account ${a.token_account}, your wallet ${e.wallet} its one authority`;
  if (tokenIxs.length !== 1) return `it carries ${tokenIxs.length} token program instructions, not exactly the build allowance the clearance names (${want})`;
  const { index, ix } = tokenIxs[0] as { index: number; ix: WireInstruction };
  const keys = ix.accounts.map((i) => tx.accounts[i]);
  // TransferChecked: source, mint, destination, authority, then any multisig signers; the tag, a u64 and a u8.
  if (ix.data.length !== 10 || ix.data[0] !== TRANSFER_CHECKED || keys.length < 4 || !keys.every((k) => k !== undefined)) {
    return `its token program instruction is not the build allowance's transfer_checked the clearance names (${want})`;
  }
  if (index < e.submitIndex) return `its build allowance's transfer_checked comes before the submit_proposal, not after it`;
  const house = await associatedTokenAccount(a.to, e.mint);
  if (house === null) return `the clearance's build allowance is paid to ${a.to}, which names no token account of ${e.mint}`;
  if (house !== a.token_account) return `the clearance names ${a.token_account} as the build allowance's token account, and ${a.to}'s token account of ${e.mint} is ${house}`;
  const [source, mint, destination, authority, ...multisig] = keys as string[];
  const view = new DataView(ix.data.buffer, ix.data.byteOffset, ix.data.byteLength);
  const amount = view.getBigUint64(1, true);
  const decimals = ix.data[9] as number;
  const wrong: string[] = [];
  if (source !== e.source) wrong.push(`from ${source}`);
  if (mint !== e.mint) wrong.push(`of ${mint}`);
  if (destination !== a.token_account) wrong.push(`to ${destination}`);
  if (authority !== e.wallet || multisig.length > 0) wrong.push(`authorized by ${[authority, ...multisig].join(', ')}`);
  if (amount.toString() !== a.base_units) wrong.push(`${amount} base units`);
  if (decimals !== e.decimals) wrong.push(`at ${decimals} decimals, not the mint's ${e.decimals}`);
  if (wrong.length > 0) return `its build allowance is not the one the clearance names (${wrong.join(', ')}; the clearance's: ${want})`;
  return null;
}

// ---------------------------------------------------------------- the withdrawal, checked before signing

/** The escrow program's close_proposal (its Anchor discriminator, the generated client's CLOSE_PROPOSAL_DISCRIMINATOR), then a 32-byte reason. */
const CLOSE_PROPOSAL_DISCRIMINATOR: readonly number[] = [213, 178, 139, 19, 50, 191, 82, 245];
/** system_program::create_account_with_seed's tag, and spl-token's InitializeAccount3. */
const CREATE_ACCOUNT_WITH_SEED = 3;
const INITIALIZE_ACCOUNT3 = 18;
/** A classic SPL Token account's size (spl-token Account::LEN). */
const TOKEN_ACCOUNT_SPACE = 165n;
/** close_proposal's optional destination: the program's own address when it is not named. */
const CLOSE_DESTINATION_INDEX = 10;

/** What a withdrawal must be: the proposal's program and wallet, and the route's answer. */
export interface WithdrawExpectation {
  /** The proposal's escrow program (get's program_id). */
  programId: string;
  /** The wallet that signs it: the proposal's, the sponsor. */
  wallet: string;
  answer: Pick<ProposalWithdrawResponse, 'proposal' | 'sponsor_token_account'>;
  /** The rent-exempt minimum of a token account on the cluster (lamports): what a fresh destination is funded with. Absent: a withdrawal that creates one is refused. */
  tokenAccountRent?: bigint;
}

/** createAddressWithSeed (system_program's Pubkey::create_with_seed): the sha256 of the base, the seed's bytes and the owning program. */
async function addressWithSeed(base: string, seed: Uint8Array, program: string): Promise<string> {
  const preimage = new Uint8Array(32 + seed.length + 32);
  preimage.set(decodeBase58(base), 0);
  preimage.set(seed, 32);
  preimage.set(decodeBase58(program), 32 + seed.length);
  return encodeBase58(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', preimage)));
}

/**
 * The fresh token account a withdrawal's two leading instructions make, or why they are not exactly that
 * (the kit's freshTokenAccountOf): create_account_with_seed funded and based by the wallet, at the address of the
 * wallet's seed for the Token program, the token account's size and rent, owned by the Token program; then
 * InitializeAccount3 of that account for `mint`, owned by the wallet.
 */
async function freshTokenAccountOf(tx: WireTransaction, create: WireInstruction, init: WireInstruction, e: WithdrawExpectation, mint: string): Promise<{ account: string } | { issue: string }> {
  const acct = (ix: WireInstruction, i: number): string | null => {
    const index = ix.accounts[i];
    return index === undefined ? null : (tx.accounts[index] ?? null);
  };
  if (create.program !== SYSTEM_PROGRAM) return { issue: `its first instruction calls ${create.program ?? 'an unknown program'}, not the system program's create_account_with_seed` };
  const d = create.data;
  const view = new DataView(d.buffer, d.byteOffset, d.byteLength);
  if (d.length < 44 || view.getUint32(0, true) !== CREATE_ACCOUNT_WITH_SEED) return { issue: 'its first instruction is not a create_account_with_seed' };
  const seedLength = Number(view.getBigUint64(36, true));
  if (seedLength > 32 || d.length !== 4 + 32 + 8 + seedLength + 8 + 8 + 32) return { issue: "its create_account_with_seed's data does not decode" };
  const seedBytes = d.slice(44, 44 + seedLength);
  let seed: string;
  try {
    seed = new TextDecoder('utf-8', { fatal: true }).decode(seedBytes); // the system program takes the seed as a str
  } catch {
    return { issue: "its create_account_with_seed's data does not decode" };
  }
  const base = encodeBase58(d.subarray(4, 36));
  const rent = view.getBigUint64(44 + seedLength, true);
  const space = view.getBigUint64(52 + seedLength, true);
  const owner = encodeBase58(d.subarray(60 + seedLength, 92 + seedLength));
  if (create.accounts.length !== 2 || acct(create, 0) !== e.wallet || base !== e.wallet) return { issue: `its create_account_with_seed is funded by ${acct(create, 0) ?? '(none)'} on the base ${base}, not by and on your wallet ${e.wallet}` };
  if (owner !== TOKEN_PROGRAM || space !== TOKEN_ACCOUNT_SPACE) return { issue: `its create_account_with_seed makes a ${space}-byte account of ${owner}, not a token account of ${TOKEN_PROGRAM}` };
  if (e.tokenAccountRent === undefined || rent !== e.tokenAccountRent) return { issue: `its create_account_with_seed funds the account with ${rent} lamports, not a token account's rent-exempt minimum${e.tokenAccountRent === undefined ? '' : ` (${e.tokenAccountRent})`}` };
  const account = acct(create, 1);
  if (account === null || account !== (await addressWithSeed(e.wallet, seedBytes, TOKEN_PROGRAM))) return { issue: `its create_account_with_seed makes ${account ?? '(none)'}, not the address of your wallet's seed ${JSON.stringify(seed)} for the Token program` };
  if (init.program !== TOKEN_PROGRAM || init.data.length !== 33 || init.data[0] !== INITIALIZE_ACCOUNT3) return { issue: "its second instruction is not the Token program's InitializeAccount3" };
  if (init.accounts.length !== 2 || acct(init, 0) !== account || acct(init, 1) !== mint) return { issue: `its InitializeAccount3 initializes ${acct(init, 0) ?? '(none)'} for ${acct(init, 1) ?? '(none)'}, not ${account} for the prize mint ${mint}` };
  const holder = encodeBase58(init.data.subarray(1, 33));
  if (holder !== e.wallet) return { issue: `its InitializeAccount3 makes the account ${holder}'s, not your wallet's ${e.wallet}` };
  return { account };
}

/**
 * Why a withdrawal (`wire`, the transaction's wire bytes) is not one the wallet should sign, or null when it is:
 * the rule the kit's `makefun sponsor withdraw` signs by (its withdrawTransactionIssue). A legacy or v0
 * message naming every account itself (no lookup table); the escrow's close_proposal, its data exactly the
 * discriminator and a reason of zeros (a withdrawal names none); the wallet its fee payer, its authority and its
 * sponsor; the Proposal account the answer named; its sponsor token account the wallet's own associated token account
 * for the vault's mint; no signer but the wallet. Either that one instruction alone, the deposit back to that account
 * (no destination named), or, when the wallet's associated token account is another key's now, exactly two
 * instructions before it that create a fresh token account of the wallet's for the mint (a create_account_with_seed
 * by and on the wallet at its seed's address for the Token program, a token account's size funded with
 * `tokenAccountRent`, then InitializeAccount3 of it for the mint, the wallet its owner), the close naming it as
 * destination and the answer naming it as where the deposit returns. Nothing else.
 */
export async function withdrawTransactionIssue(wire: Uint8Array, e: WithdrawExpectation): Promise<string | null> {
  const tx = decodeWire(wire);
  if (tx === null) return 'it does not decode as a Solana transaction';
  if (tx.lookups > 0) return 'it loads accounts from an address lookup table, and a withdrawal names every account itself';
  const ixs = tx.instructions;
  if (tx.accounts[0] !== e.wallet) return `its fee payer is ${tx.accounts[0] ?? '(none)'}, not your wallet ${e.wallet}`;
  const ix = ixs[ixs.length - 1];
  const shaped = (ixs.length === 1 || ixs.length === 3) && ix?.program === e.programId && ixs.slice(0, -1).every((other) => other.program !== e.programId);
  if (!shaped || ix === undefined) return `it is not one instruction of the escrow program ${e.programId}, nor the two that create a fresh token account of your wallet's followed by it`;
  if (!CLOSE_PROPOSAL_DISCRIMINATOR.every((b, i) => ix.data[i] === b)) return 'its escrow instruction is not a close_proposal';
  if (ix.data.length !== 8 + 32) return "its close_proposal's data does not decode";
  if (ix.data.subarray(8).some((b) => b !== 0)) return 'it names a reason: a withdrawal names none (only the house rejects with one)';
  const at = (i: number): string | null => {
    const index = ix.accounts[i];
    return index === undefined ? null : (tx.accounts[index] ?? null);
  };
  // close_proposal's accounts: authority, proposal, proposal_vault, mint, sponsor, sponsor_token_account, ..., destination (10)
  if (at(0) !== e.wallet) return `its authority is ${at(0) ?? '(none)'}, not your wallet ${e.wallet}`;
  if (at(1) !== e.answer.proposal) return `it closes ${at(1) ?? '(none)'}, not the Proposal account ${e.answer.proposal}`;
  if (at(4) !== e.wallet) return `its sponsor is ${at(4) ?? '(none)'}, not your wallet ${e.wallet}`;
  const mint = at(3);
  if (mint === null) return 'it names no mint';
  const own = await associatedTokenAccount(e.wallet, mint);
  if (own === null) return `your wallet ${e.wallet} has no token account of ${mint}`;
  if (at(5) !== own) return `its sponsor token account is ${at(5) ?? '(none)'}, not your wallet's own token account ${own} for ${mint}`;
  const destination = at(CLOSE_DESTINATION_INDEX);
  if (ixs.length === 1) {
    if (destination !== null && destination !== e.programId) return `it names ${destination} as destination with no fresh token account of your wallet's made for it`;
    if (e.answer.sponsor_token_account !== own) return `it returns the deposit to ${own}, not ${e.answer.sponsor_token_account}, where the answer says it goes`;
  } else {
    const fresh = await freshTokenAccountOf(tx, ixs[0] as WireInstruction, ixs[1] as WireInstruction, e, mint);
    if ('issue' in fresh) return fresh.issue;
    if (destination !== fresh.account) return `it returns the deposit to ${destination ?? '(none)'}, not the fresh token account ${fresh.account} it makes`;
    if (e.answer.sponsor_token_account !== fresh.account) return `it returns the deposit to ${fresh.account}, not ${e.answer.sponsor_token_account}, where the answer says it goes`;
  }
  const signers = tx.accounts.slice(0, tx.signerCount);
  if (signers.length !== 1 || signers[0] !== e.wallet) return `it asks ${signers.join(', ')} to sign, not your wallet alone`;
  return null;
}
