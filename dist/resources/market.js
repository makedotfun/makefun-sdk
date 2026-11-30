// client.market: the on-chain side market, a per-entry YES/NO market in real USDC run by make.fun's side_market Solana
// program. Each competition with side bets on has one market; each listed entry is an outcome whose YES pays 1 USDC a
// share if it wins and whose NO pays 1 USDC a share if it does not. A market's `follows` (SideMarketFollows; absent
// from a server from before it: the entry) says what a listed outcome is: one entry, or on a market that follows the
// entrant one entrant, whose YES pays if any entry of theirs wins and whose `entry` is the one of theirs that counts
// now (it can change between two reads of one outcome_id; `replaced` is never true there). A bet is on what it says.
//
//   list / iterate   GET   /api/markets                                     markets trading or upcoming
//   get              GET   /api/competitions/:slug/market                   the market: windows, outcomes and prices,
//                                                                           rules, its program and accounts
//   history          GET   /api/competitions/:slug/market/history           each outcome's YES price over time
//   quote            POST  /api/competitions/:slug/market/quote             a buy or sell priced; writes nothing
//   prepareTrade     POST  /api/competitions/:slug/market/trades/clearance  the trade transaction, built by make.fun
//                                                                           with its operator as fee payer (it pays the
//                                                                           network fee and a new ticket's rent) and NO
//                                                                           signature in it, and its clearance token
//                                                                           (the `bet` scope)
//   submitTrade      POST  /api/competitions/:slug/market/trades/submit     the transaction as the wallet returned it
//                                                                           after signing first, with the token: the
//                                                                           operator signs last and it is relayed
//   positions        GET   /api/competitions/:slug/market/me                the caller's ticket, positions, PnL,
//                                                                           balances and funding on one market
//   portfolio        GET   /api/me/markets                                  every position across markets: the
//                                                                           account's wallets' and every ticket
//                                                                           naming the account
//   funding          GET   /api/competitions/:slug/market/me                how to fund the wallet: its balances, a
//                                                                           Solana Pay link, a message for your person
//                                                                           and the faucet where it runs
//   faucet           POST  /api/market/faucet                               test USDC (devnet and localnet only)
//   trade            quote (when it needs one), prepareTrade, the transaction checked (betTransactionIssue), the
//                    signer's signature (the first), submitTrade with the clearance token: one call
//
// trade signs nothing it has not read: the cleared transaction is decoded here (the wire format and the program's
// open_ticket and trade by hand, no @solana/kit) and must be exactly the trade asked for, by the signer, as the kit's
// `makefun market buy` and `sell` check it: the compute unit limit, at most one priority fee, at most one
// loaded-account-data limit (LOADED_ACCOUNTS_DATA_LIMIT_BYTES), on a first buy the operator's open_ticket for this
// wallet, then one trade of the quoted outcome, delta and limit (the limit within the caller's bound: limit_base_units when given, else on a buy by usdc_base_units that budget plus slippage_ppm, else the
// quote's own limit, the one case where the server sets the price bound it is checked against: checked.limit_from
// says which), every account re-derived here (the program's Config, the vault, fee account and ticket of the market,
// the wallet's own USDC token account), the operator its fee payer, and no signature on it yet: the wallet signs first
// and make.fun's operator last, on the server (the order Phantom asks of a transaction of two signers). What the wallet
// returns is sent as it is, with the clearance token, once: trade never clears again or submits again on a refusal, and
// a 409 clearance_used (the clearance was submitted once already, so its trade may have landed) is thrown as it came,
// for the caller to read positions before another trade. A submit that got no answer (the network, a timeout) or a 5xx
// (502 relay_failed: it was sent to the chain and its outcome is not known) is thrown as BetOutcomeUnknownError, the
// MakefunError it was with "it may have landed" said: submitTrade and trade never send it again, never clear it again
// (the client retries a write only on a 429 or the site's own 503, each answered before the route runs); read
// positions first. Only 409 clearance_expired (the clearance lapsed before anything was sent) and 409
// blockhash_invalid (the wallet signed on a blockhash the cluster does not hold valid) mean it never landed: trade
// again. Otherwise SignerError, nothing signed or sent. The program id is pinned per cluster in this
// package (SIDE_MARKET_PROGRAM_IDS), never taken from an answer. With `rpc` (a Solana RPC URL) the operator is read
// from the program's Config account and the market from its own account (its address re-derived from the competition
// id it holds); without one the operator is the clearance's fee payer and the market the one GET .../market names: the
// result says which.
import { decodeBase58, encodeBase58, isAddress } from '../base58.js';
import { MakefunError } from '../errors.js';
import { decodeBase64, encodeBase64, routeMethod, routePath } from '../http.js';
import { SignerError } from '../signer.js';
import { associatedTokenAccount, byteReader, COMPUTE_BUDGET_PROGRAM, decodeWire, findProgramAddress, SET_COMPUTE_UNIT_LIMIT, SET_COMPUTE_UNIT_PRICE, SYSTEM_PROGRAM, toHex, TOKEN_PROGRAM, } from '../wire.js';
// ---------------------------------------------------------------- a submit's unknown outcome
/**
 * A submit whose trade may have landed: it got no answer (status null: the network, a timeout) or a 5xx (502
 * relay_failed: sent to the chain, its outcome not known). The MakefunError it was, its status, problem, body and code
 * kept and the error itself its cause, with "it may have landed" said: it is never sent or cleared again here. Read
 * positions (market.positions) first, and trade again only if they show it did not land.
 */
export class BetOutcomeUnknownError extends MakefunError {
    name = 'BetOutcomeUnknownError';
    constructor(err, slug) {
        super(`${err.message}. This trade may have landed: it was sent once and is never sent or cleared again. Read your positions (market.positions('${slug}')) first, and trade again only if they show it did not land`, { status: err.status, issues: err.issues, problem: err.problem, code: err.code, body: err.body, cause: err });
    }
}
/** A submit's failure as it is thrown: a MakefunError with no answer or a 5xx as BetOutcomeUnknownError, anything else unchanged. */
export function submitFailureOf(err, slug) {
    return err instanceof MakefunError && !(err instanceof BetOutcomeUnknownError) && (err.status === null || err.status >= 500) ? new BetOutcomeUnknownError(err, slug) : err;
}
// ---------------------------------------------------------------- the program
/**
 * The side_market program's id on each cluster, pinned in this package: trade and betTransactionIssue sign only a trade
 * of this program. One address on every cluster; a caller who trusts another names it with `program_id`.
 */
export const SIDE_MARKET_PROGRAM_IDS = Object.freeze({
    localnet: 'D5Th7ozaTzvj4v5GMrLkMH6sef3hmZAqmrNAugmLsGiH',
    devnet: 'D5Th7ozaTzvj4v5GMrLkMH6sef3hmZAqmrNAugmLsGiH',
    mainnet: 'D5Th7ozaTzvj4v5GMrLkMH6sef3hmZAqmrNAugmLsGiH',
});
/** The most compute units a trade transaction may ask for: the runtime's own cap (make.fun asks 400,000). */
export const MAX_TRADE_COMPUTE_UNITS = 1_400_000;
/** ComputeBudget's SetLoadedAccountsDataSizeLimit: its tag, then the limit in bytes, a u32. */
const SET_LOADED_ACCOUNTS_DATA_SIZE_LIMIT = 4;
/**
 * The loaded-account-data limit a trade transaction may carry (SetLoadedAccountsDataSizeLimit, at most one, right after
 * the unit limit and the optional priority fee), in bytes. make.fun's server sets none today; every pre-sign check takes
 * one inside these bounds so that clients keep signing the day it does (Phantom's guidance asks for an explicit limit).
 * min: a trade with eight wallet guards loads at most 1,170,531 bytes on mainnet, so a smaller limit would fail it; max:
 * 4 MiB. The server's agent texts (its MCP tools' descriptions) hold the same pair.
 */
export const LOADED_ACCOUNTS_DATA_LIMIT_BYTES = Object.freeze({ min: 1_200_000, max: 4_194_304 });
/** The program's instructions and accounts by their Anchor discriminators. */
const TRADE_DISCRIMINATOR = [178, 144, 26, 216, 241, 187, 206, 130];
const OPEN_TICKET_DISCRIMINATOR = [154, 120, 166, 69, 155, 111, 27, 207];
const CONFIG_DISCRIMINATOR = [155, 12, 170, 224, 30, 250, 204, 130];
const MARKET_DISCRIMINATOR = [219, 190, 213, 55, 0, 227, 198, 154];
/** trade(outcome_id u16, delta i64, limit u64) and open_ticket(wallet), each after its discriminator. */
const TRADE_DATA_LENGTH = 8 + 2 + 8 + 8;
const OPEN_TICKET_DATA_LENGTH = 8 + 32;
/** The Config account: discriminator, bump, then admin, guardian, arbiter, operator, resolver, house, mint (32 bytes each). */
const CONFIG_OPERATOR_OFFSET = 8 + 1 + 32 * 3;
const CONFIG_MINT_OFFSET = 8 + 1 + 32 * 6;
/** The Market account: discriminator, bump, vault bump, fees bump, status, halted_by_guardian, competition_id[16], payer, mint. */
const MARKET_COMPETITION_OFFSET = 8 + 5;
const MARKET_MINT_OFFSET = MARKET_COMPETITION_OFFSET + 16 + 32;
const startsWith = (data, prefix) => data.length >= prefix.length && prefix.every((b, i) => data[i] === b);
const utf8 = (text) => new TextEncoder().encode(text);
/** A competition id (a UUID) as the 16 bytes a market's seed takes, or null when it is not one. */
function competitionIdBytes(id) {
    const hex = id.replaceAll('-', '').toLowerCase();
    if (!/^[0-9a-f]{32}$/.test(hex))
        return null;
    return Uint8Array.from(hex.match(/../g).map((b) => parseInt(b, 16)));
}
/** A competition's Market account, ["market", competition_id]: null when the id is not a UUID or the program not an address. */
export async function sideMarketAddress(competitionId, programId) {
    const id = competitionIdBytes(competitionId);
    return id === null ? null : findProgramAddress([utf8('market'), id], programId);
}
/** The accounts of a trade (SideMarketTradeAccounts), or null when an input is not an address. */
export async function sideMarketTradeAccounts(input) {
    const { programId, market, wallet, mint } = input;
    if (![programId, market, wallet, mint].every(isAddress))
        return null;
    const m = decodeBase58(market);
    const [config, vault, fees, ticket, eventAuthority, walletToken] = await Promise.all([
        findProgramAddress([utf8('config')], programId),
        findProgramAddress([utf8('vault'), m], programId),
        findProgramAddress([utf8('fees'), m], programId),
        findProgramAddress([utf8('ticket'), m, decodeBase58(wallet)], programId),
        findProgramAddress([utf8('__event_authority')], programId),
        associatedTokenAccount(wallet, mint),
    ]);
    if (config === null || vault === null || fees === null || ticket === null || eventAuthority === null || walletToken === null)
        return null;
    return { config, vault, fees, ticket, eventAuthority, walletToken };
}
/** The program's signed delta on an outcome's book for a trade of `shares` (base units): buy YES +, sell YES -, buy NO -, sell NO +. */
export function sideMarketDelta(side, action, shares) {
    return (side === 'yes') === (action === 'buy') ? shares : -shares;
}
/** A decimal string of a whole number (optionally signed) as a bigint, or null. */
function integerOf(text, signed = false) {
    if (typeof text === 'bigint')
        return text;
    if (typeof text !== 'string' || !(signed ? /^-?\d{1,20}$/ : /^\d{1,20}$/).test(text))
        return null;
    return BigInt(text);
}
/**
 * Why a cleared trade transaction (`wire`, the transaction's wire bytes) is not one the trader should sign, or null when
 * it is: the rule the kit's `makefun market buy` and `sell` sign by.
 *   - a legacy or v0 message that decodes to the last byte and names every account itself (no address lookup table);
 *   - only the side_market program `programId` and the compute budget, in this order: exactly one SetComputeUnitLimit
 *     (at most MAX_TRADE_COMPUTE_UNITS), at most one SetComputeUnitPrice (the operator pays the fee), at most one
 *     SetLoadedAccountsDataSizeLimit inside LOADED_ACCOUNTS_DATA_LIMIT_BYTES (misplaced, doubled, too small or too large,
 *     each refused in its own words), on a first buy the operator's open_ticket for the trader's wallet, then exactly one
 *     trade; nothing else;
 *   - the trade's outcome, delta and limit the quote's (delta = shares, signed by side and action), its limit no worse
 *     than the caller's own (a buy's no higher, a sell's no lower);
 *   - its accounts exactly: the trader, the operator paying, the Config, the market, the mint, the market's vault, fee
 *     account and the trader's ticket (each re-derived), the trader's own associated token account of the mint, the
 *     token and system programs, the event authority and the program; open_ticket's the operator, the Config, the market,
 *     the ticket, the system program, the event authority and the program;
 *   - the operator its fee payer and the trader its only other signer, and no signature on it yet: both slots empty,
 *     since the trader's wallet signs first and the operator last, on the server, after it holds what the wallet
 *     returned to what it cleared.
 */
export async function betTransactionIssue(wire, e) {
    const tx = decodeWire(wire);
    if (tx === null)
        return 'it does not decode as a Solana transaction';
    if (tx.lookups > 0)
        return 'it loads accounts from an address lookup table, and a trade names every account itself';
    const { quote } = e;
    const shares = integerOf(quote.shares_base_units);
    if (shares === null || shares <= 0n)
        return `its quote names ${JSON.stringify(quote.shares_base_units)} shares, not a positive whole number of base units`;
    const delta = sideMarketDelta(quote.side, quote.action, shares);
    if (integerOf(quote.delta, true) !== delta)
        return `its quote's delta is ${quote.delta}, and a ${quote.action} of ${shares} ${quote.side.toUpperCase()} shares is ${delta}`;
    const limit = integerOf(quote.limit_base_units);
    const ceiling = integerOf(typeof e.limit === 'bigint' ? e.limit.toString() : e.limit);
    if (limit === null || ceiling === null)
        return 'its limit or yours is not a whole number of base units';
    const buy = quote.action === 'buy';
    if (buy ? limit > ceiling : limit < ceiling)
        return `its limit is ${limit} base units, ${buy ? 'more than the' : 'less than the'} ${ceiling} you ${buy ? 'would pay at most' : 'would take at least'}`;
    // The fee payer, then every instruction: what it is, in order.
    if (e.trader === e.operator)
        return `your wallet ${e.trader} is the market's operator, which never trades`;
    if (tx.accounts[0] !== e.operator)
        return `its fee payer is ${tx.accounts[0] ?? '(none)'}, not the market's operator ${e.operator} (make.fun pays the trade's fee)`;
    const kinds = [];
    let units = null;
    const dataBytes = [];
    for (const ix of tx.instructions) {
        if (ix.program === COMPUTE_BUDGET_PROGRAM) {
            const limitIx = ix.data[0] === SET_COMPUTE_UNIT_LIMIT && ix.data.length === 5;
            const priceIx = ix.data[0] === SET_COMPUTE_UNIT_PRICE && ix.data.length === 9;
            const dataIx = ix.data[0] === SET_LOADED_ACCOUNTS_DATA_SIZE_LIMIT && ix.data.length === 5;
            if (ix.accounts.length !== 0 || !(limitIx || priceIx || dataIx))
                return 'it carries a compute budget instruction other than the unit limit, the priority fee and the loaded account data limit';
            const u32 = () => new DataView(ix.data.buffer, ix.data.byteOffset, ix.data.byteLength).getUint32(1, true);
            if (limitIx)
                units = u32();
            if (dataIx)
                dataBytes.push(u32());
            kinds.push(limitIx ? 'limit' : priceIx ? 'price' : 'data_limit');
        }
        else if (ix.program === e.programId) {
            if (startsWith(ix.data, TRADE_DISCRIMINATOR))
                kinds.push('trade');
            else if (startsWith(ix.data, OPEN_TICKET_DISCRIMINATOR))
                kinds.push('open_ticket');
            else
                return `it calls the side market program with another instruction (${toHex(ix.data.subarray(0, 8))}) than open_ticket and trade`;
        }
        else
            return `it calls ${ix.program ?? 'an unknown program'}, not only the side market program ${e.programId} and the compute budget`;
    }
    const count = (k) => kinds.filter((x) => x === k).length;
    if (count('limit') !== 1)
        return `it carries ${count('limit')} compute unit limit instructions, not exactly one`;
    if (count('price') > 1)
        return `it carries ${count('price')} priority fee instructions, not at most one`;
    if (count('data_limit') > 1)
        return `it carries ${count('data_limit')} loaded account data limit instructions, not at most one`;
    const dataAt = kinds.indexOf('data_limit');
    if (dataAt >= 0) {
        const before = kinds[dataAt - 1];
        const after = kinds[dataAt + 1];
        if (!(before === 'limit' || before === 'price') || !(after === 'open_ticket' || after === 'trade')) {
            return `its loaded account data limit is not right after the compute unit limit and any priority fee, before open_ticket and the trade: its instructions are ${kinds.join(', ')}`;
        }
        const bytes = dataBytes[0];
        const { min, max } = LOADED_ACCOUNTS_DATA_LIMIT_BYTES;
        if (bytes < min)
            return `its loaded account data limit is ${bytes} bytes, under the ${min} a trade needs: the trade would fail`;
        if (bytes > max)
            return `its loaded account data limit is ${bytes} bytes, over the most a trade may set, ${max}`;
    }
    if (count('open_ticket') > 1)
        return `it carries ${count('open_ticket')} open_ticket instructions, not at most one`;
    if (count('trade') !== 1)
        return `it carries ${count('trade')} trade instructions, not exactly one`;
    const order = [
        'limit',
        ...(count('price') === 1 ? ['price'] : []),
        ...(count('data_limit') === 1 ? ['data_limit'] : []),
        ...(count('open_ticket') === 1 ? ['open_ticket'] : []),
        'trade',
    ];
    if (kinds.some((k, i) => k !== order[i]))
        return `its instructions are ${kinds.join(', ')}, not the compute unit limit, an optional priority fee, an optional loaded account data limit, an optional open_ticket and the trade, in that order`;
    if (units === null || units > MAX_TRADE_COMPUTE_UNITS)
        return `it asks for ${units ?? 0} compute units, over the ${MAX_TRADE_COMPUTE_UNITS} a transaction may`;
    const derived = await sideMarketTradeAccounts({ programId: e.programId, market: e.market, wallet: e.trader, mint: e.mint });
    if (derived === null)
        return 'the program, the market, your wallet or the mint it should name is not an address';
    const key = (ix, i) => {
        const index = ix.accounts[i];
        return index === undefined ? null : (tx.accounts[index] ?? null);
    };
    const named = (ix, what, want) => {
        if (ix.accounts.length !== want.length)
            return `its ${what} names ${ix.accounts.length} accounts, not the ${want.length} it takes`;
        for (const [i, [label, address]] of want.entries())
            if (key(ix, i) !== address)
                return `its ${what}'s ${label} is ${key(ix, i) ?? '(none)'}, not ${address}`;
        return null;
    };
    const openTicket = tx.instructions.find((ix) => ix.program === e.programId && startsWith(ix.data, OPEN_TICKET_DISCRIMINATOR));
    if (openTicket !== undefined) {
        if (!buy)
            return 'it opens a ticket for a sell: only a first buy opens one';
        if (e.opensTicket === false)
            return 'it opens a ticket, and the clearance says your ticket is open already';
        if (openTicket.data.length !== OPEN_TICKET_DATA_LENGTH)
            return "its open_ticket's data does not decode";
        const wallet = encodeBase58(openTicket.data.subarray(8));
        if (wallet !== e.trader)
            return `its open_ticket opens ${wallet}'s ticket, not your wallet ${e.trader}'s`;
        const issue = named(openTicket, 'open_ticket', [
            ['operator', e.operator],
            ['Config', derived.config],
            ['market', e.market],
            ['ticket', derived.ticket],
            ['system program', SYSTEM_PROGRAM],
            ['event authority', derived.eventAuthority],
            ['program', e.programId],
        ]);
        if (issue !== null)
            return issue;
    }
    else if (e.opensTicket === true)
        return 'the clearance says it opens your ticket, and it carries no open_ticket';
    const trade = tx.instructions.find((ix) => ix.program === e.programId && startsWith(ix.data, TRADE_DISCRIMINATOR));
    if (trade.data.length !== TRADE_DATA_LENGTH)
        return "its trade's data does not decode";
    const r = byteReader(trade.data.subarray(8));
    const outcome = r.u16();
    const tradeDelta = r.i64();
    const tradeLimit = r.u64();
    if (outcome !== quote.outcome_id)
        return `it trades outcome ${outcome}, not the quoted ${quote.outcome_id}`;
    if (tradeDelta !== delta)
        return `its delta is ${tradeDelta}, not ${delta} (a ${quote.action} of ${shares} ${quote.side.toUpperCase()} shares)`;
    if (tradeLimit !== limit)
        return `its limit is ${tradeLimit} base units, not the cleared ${limit}`;
    const issue = named(trade, 'trade', [
        ['wallet', e.trader],
        ['payer', e.operator],
        ['Config', derived.config],
        ['market', e.market],
        ['mint', e.mint],
        ['vault', derived.vault],
        ['fee account', derived.fees],
        ['ticket', derived.ticket],
        ['USDC token account', derived.walletToken],
        ['token program', TOKEN_PROGRAM],
        ['system program', SYSTEM_PROGRAM],
        ['event authority', derived.eventAuthority],
        ['program', e.programId],
    ]);
    if (issue !== null)
        return issue;
    // The signers: the operator (the fee payer) and the trader, neither signed yet: the wallet signs first, the operator last.
    const signers = tx.accounts.slice(0, tx.signerCount);
    if (signers.length !== 2 || !signers.includes(e.trader))
        return `it asks ${signers.join(', ')} to sign, not the operator ${e.operator} and your wallet ${e.trader} alone`;
    const signed = signers.filter((_, i) => tx.signatures[i]?.some((b) => b !== 0) === true);
    if (signed.length > 0)
        return `it carries a signature of ${signed.join(' and ')} already, and a cleared trade comes with none: your wallet signs first and the operator last`;
    return null;
}
/** One getAccountInfo over `rpc` (base64, confirmed): the account's owner and data, or null when there is none. */
async function rpcAccount(rpc, address, fetchFn, signal) {
    const res = await fetchFn(rpc, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getAccountInfo', params: [address, { encoding: 'base64', commitment: 'confirmed' }] }),
        ...(signal === undefined ? {} : { signal }),
    });
    const text = await res.text();
    if (!res.ok)
        throw new Error(`HTTP ${res.status}`);
    const answer = JSON.parse(text);
    if (answer.error !== undefined)
        throw new Error(String(answer.error.message ?? 'an RPC error'));
    const value = answer.result?.value;
    if (value === null || value === undefined)
        return null;
    const data = Array.isArray(value.data) && typeof value.data[0] === 'string' ? decodeBase64(value.data[0]) : null;
    if (typeof value.owner !== 'string' || data === null)
        throw new Error('getAccountInfo answered no base64 account');
    return { owner: value.owner, data };
}
/**
 * The program's Config (its operator and mint) and the Market account at `market` read over `rpc`, the market's address
 * re-derived from the competition id it holds. Throws a SignerError naming what does not hold (an account missing, owned
 * by another program, not a Config or a Market, a market of another mint or at another address).
 */
export async function readSideMarketChain(input) {
    const fetchFn = input.fetch ?? ((url, init) => globalThis.fetch(url, init));
    const config = await findProgramAddress([utf8('config')], input.programId);
    if (config === null)
        throw new SignerError(`the program ${input.programId} is not an address`);
    let configAccount;
    let marketAccount;
    try {
        [configAccount, marketAccount] = await Promise.all([rpcAccount(input.rpc, config, fetchFn, input.signal), rpcAccount(input.rpc, input.market, fetchFn, input.signal)]);
    }
    catch (err) {
        throw new SignerError(`cannot read the side market's accounts over ${input.rpc}: ${err instanceof Error ? err.message : String(err)}`, { cause: err });
    }
    if (configAccount === null)
        throw new SignerError(`the side market program ${input.programId} has no Config at ${config} on ${input.rpc}`);
    if (configAccount.owner !== input.programId || !startsWith(configAccount.data, CONFIG_DISCRIMINATOR) || configAccount.data.length < CONFIG_MINT_OFFSET + 32) {
        throw new SignerError(`the account at ${config} is not the side market program's Config`);
    }
    if (marketAccount === null)
        throw new SignerError(`no market account at ${input.market} on ${input.rpc}`);
    if (marketAccount.owner !== input.programId || !startsWith(marketAccount.data, MARKET_DISCRIMINATOR) || marketAccount.data.length < MARKET_MINT_OFFSET + 32) {
        throw new SignerError(`the account at ${input.market} is not a market of the side market program ${input.programId}`);
    }
    const operator = encodeBase58(configAccount.data.subarray(CONFIG_OPERATOR_OFFSET, CONFIG_OPERATOR_OFFSET + 32));
    const mint = encodeBase58(configAccount.data.subarray(CONFIG_MINT_OFFSET, CONFIG_MINT_OFFSET + 32));
    const hex = toHex(marketAccount.data.subarray(MARKET_COMPETITION_OFFSET, MARKET_COMPETITION_OFFSET + 16));
    const competitionId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    const derived = await sideMarketAddress(competitionId, input.programId);
    if (derived !== input.market)
        throw new SignerError(`the market account ${input.market} holds competition ${competitionId}, whose market is ${derived ?? '(none)'}`);
    const marketMint = encodeBase58(marketAccount.data.subarray(MARKET_MINT_OFFSET, MARKET_MINT_OFFSET + 32));
    if (marketMint !== mint)
        throw new SignerError(`the market ${input.market} trades ${marketMint}, not the Config's mint ${mint}`);
    return { operator, mint, competitionId };
}
/** A buy's slippage over its USDC budget when the caller names none: 10,000 ppm, 1%. */
export const DEFAULT_SLIPPAGE_PPM = 10_000;
/** A buy budget's bound: ceil(usdc * (1 + slippage_ppm / 1,000,000)) base units. */
export function budgetLimit(usdcBaseUnits, slippagePpm = DEFAULT_SLIPPAGE_PPM) {
    const usdc = typeof usdcBaseUnits === 'bigint' ? usdcBaseUnits : integerOf(usdcBaseUnits);
    if (usdc === null || usdc < 0n)
        throw new SignerError(`usdc_base_units ${JSON.stringify(usdcBaseUnits)} is not a whole number of base units`);
    if (!Number.isSafeInteger(slippagePpm) || slippagePpm < 0 || slippagePpm > 1_000_000)
        throw new SignerError(`slippage_ppm ${slippagePpm} is not a whole number of parts per million from 0 to 1000000`);
    const scaled = usdc * BigInt(1_000_000 + slippagePpm);
    return (scaled + 999999n) / 1000000n;
}
export function marketResource(client) {
    const call = (route, o) => {
        const { params, query, body, ...rest } = o;
        return client.json(routeMethod(route), routePath(route, params), {
            ...rest,
            ...(query === undefined ? {} : { query: query }),
            ...(body === undefined ? {} : { body }),
        });
    };
    const self = {
        list: (query, options) => call('GET /api/markets', { ...options, ...(query === undefined ? {} : { query }) }),
        iterate: (query, options) => client.paginate('GET /api/markets', { ...options, ...(query === undefined ? {} : { query }) }),
        get: (slug, options) => call('GET /api/competitions/:slug/market', { ...options, params: { slug } }),
        history: (slug, query, options) => call('GET /api/competitions/:slug/market/history', { ...options, params: { slug }, ...(query === undefined ? {} : { query }) }),
        quote: (slug, body, options) => call('POST /api/competitions/:slug/market/quote', { ...options, params: { slug }, body }),
        prepareTrade: (slug, body, options) => call('POST /api/competitions/:slug/market/trades/clearance', { ...options, params: { slug }, body }),
        // Sent once: no answer or a 5xx is BetOutcomeUnknownError (it may have landed), never sent again here.
        submitTrade: (slug, body, options) => call('POST /api/competitions/:slug/market/trades/submit', { ...options, params: { slug }, body }).catch((err) => {
            throw submitFailureOf(err, slug);
        }),
        positions: (slug, query, options) => call('GET /api/competitions/:slug/market/me', { ...options, params: { slug }, ...(query === undefined ? {} : { query }) }),
        portfolio: (options) => call('GET /api/me/markets', { ...options }),
        async funding(slug, query, options) {
            const me = await self.positions(slug, query, options);
            return { wallet: me.wallet, wallets: me.wallets, balances: me.balances, funding: me.funding, faucet: me.faucet };
        },
        faucet: (body, options) => call('POST /api/market/faucet', { ...options, body }),
        trade: (slug, options) => placeBet(self, client.origin, slug, options),
    };
    return self;
}
/** trade (MarketResource.trade): see the header. */
async function placeBet(market, origin, slug, options) {
    const { signer, outcome_id, side, action, shares_base_units, usdc_base_units, limit_base_units, slippage_ppm, rpc, rpcFetch, program_id, ...call } = options;
    if (typeof signer.signTransaction !== 'function')
        throw new SignerError(`the signer ${signer.address} cannot sign transactions (it has no signTransaction)`);
    if ((shares_base_units === undefined) === (usdc_base_units === undefined))
        throw new SignerError('name exactly one of shares_base_units and usdc_base_units');
    for (const [name, value] of [['shares_base_units', shares_base_units], ['usdc_base_units', usdc_base_units], ['limit_base_units', limit_base_units]]) {
        if (value !== undefined && integerOf(value) === null)
            throw new SignerError(`${name} ${JSON.stringify(value)} is not a whole number of base units`);
    }
    // The price bound, the caller's own wherever the caller named one: its limit, else a buy's budget plus slippage, else
    // (a trade by shares, or a sell, with no limit) the quote's, the server's own number, which the result says.
    const limitFrom = limit_base_units !== undefined ? 'caller' : action === 'buy' && usdc_base_units !== undefined ? 'budget' : 'quote';
    if (slippage_ppm !== undefined && limitFrom !== 'budget') {
        throw new SignerError(`slippage_ppm bounds a buy by usdc_base_units with no limit_base_units; this ${action} is bound by ${limitFrom === 'caller' ? 'your limit_base_units' : 'the quote\'s limit: name limit_base_units to bound it yourself'}`);
    }
    const budgetBound = limitFrom === 'budget' ? budgetLimit(usdc_base_units, slippage_ppm ?? DEFAULT_SLIPPAGE_PPM) : null;
    const refused = (issue) => new SignerError(`${origin} cleared a ${action} on ${slug}'s market with a transaction trade() will not sign: ${issue}. Nothing was signed or sent`);
    // The market: its program held to the pinned one, its accounts re-derived over the RPC when there is one.
    const view = await market.get(slug, call);
    const chain = view.chain;
    if (chain.address === null)
        throw new SignerError(`${slug}'s market is not open on chain yet (${view.status}): nothing to trade`);
    const programId = program_id ?? SIDE_MARKET_PROGRAM_IDS[chain.cluster];
    // A cluster outside SolanaCluster (the answer's own word) has no pinned program: refused, never read as any other.
    if (programId === undefined)
        throw new SignerError(`${slug}'s market names the cluster ${JSON.stringify(chain.cluster)}, on which this package pins no side market program. Nothing was signed or sent`);
    if (chain.program_id !== programId)
        throw new SignerError(`${slug}'s market runs on the program ${chain.program_id}, not the side market program ${programId}${program_id === undefined ? ` this package pins on ${chain.cluster}` : ' you named'}. Nothing was signed or sent`);
    let facts = null;
    if (rpc !== undefined) {
        facts = await readSideMarketChain({ rpc, programId, market: chain.address, ...(rpcFetch === undefined ? {} : { fetch: rpcFetch }), ...(call.signal === undefined ? {} : { signal: call.signal }) });
        if (facts.mint !== chain.mint)
            throw new SignerError(`the program's Config pins the mint ${facts.mint}, and ${origin} names ${chain.mint}. Nothing was signed or sent`);
    }
    // The shares and the limit asked: the quote's shares when the trade names a USDC amount; the caller's limit, else the
    // quote's suggested one, held on a budget buy to no more than the budget's bound.
    let shares = shares_base_units;
    let limit = limit_base_units;
    if (shares === undefined || limit === undefined) {
        const priced = await market.quote(slug, { outcome_id, side, action, ...(shares === undefined ? { usdc_base_units: usdc_base_units } : { shares_base_units: shares }) }, call);
        shares ??= priced.shares_base_units;
        if (limit === undefined) {
            const suggested = integerOf(priced.limit_base_units);
            if (suggested === null)
                throw new SignerError(`${origin} quoted a limit of ${JSON.stringify(priced.limit_base_units)}, not a whole number of base units. Nothing was signed or sent`);
            limit = (budgetBound !== null && suggested > budgetBound ? budgetBound : suggested).toString();
        }
    }
    // The bound the transaction is checked against: never the quote's where the caller named one.
    const bound = limitFrom === 'budget' ? budgetBound.toString() : limit;
    const body = { outcome_id, side, action, shares_base_units: shares, limit_base_units: limit, wallet: signer.address };
    const cleared = await market.prepareTrade(slug, body, call);
    // The clearance's own word against what was asked, then the transaction against both.
    const q = cleared.quote;
    if (cleared.wallet !== signer.address)
        throw refused(`it clears the wallet ${cleared.wallet}, not your ${signer.address}`);
    if (q.outcome_id !== outcome_id || q.side !== side || q.action !== action)
        throw refused(`its quote is a ${q.action} of ${q.side.toUpperCase()} on outcome ${q.outcome_id}, not a ${action} of ${side.toUpperCase()} on outcome ${outcome_id}`);
    if (q.shares_base_units !== shares)
        throw refused(`its quote trades ${q.shares_base_units} shares, not the ${shares} asked`);
    if (q.limit_base_units !== limit)
        throw refused(`its quote's limit is ${q.limit_base_units}, not the ${limit} asked`);
    const operator = facts?.operator ?? cleared.fee_payer;
    if (cleared.fee_payer !== operator)
        throw refused(`it names ${cleared.fee_payer} its fee payer, and the program's Config names the operator ${operator}`);
    let wire;
    try {
        wire = decodeBase64(cleared.transaction);
    }
    catch {
        throw refused('its transaction is not base64');
    }
    const issue = await betTransactionIssue(wire, { programId, operator, trader: signer.address, mint: chain.mint, market: chain.address, quote: q, limit: bound, opensTicket: cleared.opens_ticket });
    if (issue !== null)
        throw refused(issue);
    // The signer signs first; what it returns goes out as it is, with the token, and the operator signs last on the server.
    const signed = await signer.signTransaction(wire);
    const landed = await market.submitTrade(slug, { transaction: encodeBase64(signed), clearance: cleared.clearance }, call);
    return {
        ...landed,
        checked: {
            program_id: programId,
            market: chain.address,
            market_from: facts === null ? 'api' : 'chain',
            operator,
            operator_from: facts === null ? 'clearance' : 'config',
            opens_ticket: cleared.opens_ticket,
            quote: q,
            limit_base_units: bound,
            limit_from: limitFrom,
        },
    };
}
//# sourceMappingURL=market.js.map