import type { ProposalDepositResponse, ProposalSuggestionView, ProposalWithdrawResponse } from '../api-types/proposal.js';
import type { BodyOf, PublicRoute, QueryOf, ResponseOf } from '../api-types/public.js';
import type { CallOptions, MakefunClient } from '../client.js';
import { MakefunError } from '../errors.js';
import type { PageItem } from '../paging.js';
import { type Signer } from '../signer.js';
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
export declare const SUGGESTION_WAIT_MS = 420000;
export interface WaitForSuggestionOptions extends CallOptions {
    /** The deadline, in milliseconds from the call: the last ask is made at it. Default SUGGESTION_WAIT_MS. */
    timeout_ms?: number;
}
/** waitForSuggestion's deadline passed with the suggestion still pending. `suggestion` is its last view; ask again with suggestion(id). */
export declare class SuggestionTimeoutError extends MakefunError {
    name: string;
    readonly suggestion: ProposalSuggestionView;
    constructor(view: ProposalSuggestionView, timeoutMs: number);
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
export declare function proposalsResource(client: MakefunClient): ProposalsResource;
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
export declare function depositTransactionIssue(wire: Uint8Array, e: DepositExpectation): Promise<string | null>;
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
export declare function withdrawTransactionIssue(wire: Uint8Array, e: WithdrawExpectation): Promise<string | null>;
export {};
//# sourceMappingURL=proposals.d.ts.map