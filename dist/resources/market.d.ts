import type { SolanaCluster } from '../api-types/chain.js';
import type { SideMarketAction, SideMarketClearanceBody, SideMarketFaucetBody, SideMarketHistoryQuery, SideMarketMeQuery, SideMarketMeResponse, SideMarketQuote, SideMarketQuoteBody, SideMarketRoutes, SideMarketSide, SideMarketSubmitBody, SideMarketSubmitResponse, SideMarketSummary } from '../api-types/market.js';
import type { PageQuery } from '../api-types/shared.js';
import type { CallOptions, FetchLike, MakefunClient } from '../client.js';
import { MakefunError } from '../errors.js';
import { type Signer } from '../signer.js';
/**
 * A submit whose trade may have landed: it got no answer (status null: the network, a timeout) or a 5xx (502
 * relay_failed: sent to the chain, its outcome not known). The MakefunError it was, its status, problem, body and code
 * kept and the error itself its cause, with "it may have landed" said: it is never sent or cleared again here. Read
 * positions (market.positions) first, and trade again only if they show it did not land.
 */
export declare class BetOutcomeUnknownError extends MakefunError {
    name: string;
    constructor(err: MakefunError, slug: string);
}
/** A submit's failure as it is thrown: a MakefunError with no answer or a 5xx as BetOutcomeUnknownError, anything else unchanged. */
export declare function submitFailureOf(err: unknown, slug: string): unknown;
/**
 * The side_market program's id on each cluster, pinned in this package: trade and betTransactionIssue sign only a trade
 * of this program. One address on every cluster; a caller who trusts another names it with `program_id`.
 */
export declare const SIDE_MARKET_PROGRAM_IDS: Readonly<Record<SolanaCluster, string>>;
/** The most compute units a trade transaction may ask for: the runtime's own cap (make.fun asks 400,000). */
export declare const MAX_TRADE_COMPUTE_UNITS = 1400000;
/**
 * The loaded-account-data limit a trade transaction may carry (SetLoadedAccountsDataSizeLimit, at most one, right after
 * the unit limit and the optional priority fee), in bytes. make.fun's server sets none today; every pre-sign check takes
 * one inside these bounds so that clients keep signing the day it does (Phantom's guidance asks for an explicit limit).
 * min: a trade with eight wallet guards loads at most 1,170,531 bytes on mainnet, so a smaller limit would fail it; max:
 * 4 MiB. The server's agent texts (its MCP tools' descriptions) hold the same pair.
 */
export declare const LOADED_ACCOUNTS_DATA_LIMIT_BYTES: Readonly<{
    min: number;
    max: number;
}>;
/** A competition's Market account, ["market", competition_id]: null when the id is not a UUID or the program not an address. */
export declare function sideMarketAddress(competitionId: string, programId: string): Promise<string | null>;
/** The accounts a trade on `market` by `wallet` names, each derived here from the program, the market, the wallet and the mint. */
export interface SideMarketTradeAccounts {
    /** The program's Config, ["config"]. */
    config: string;
    /** The market's vault token account, ["vault", market]. */
    vault: string;
    /** Its fee account, ["fees", market]. */
    fees: string;
    /** The wallet's Ticket, ["ticket", market, wallet]. */
    ticket: string;
    /** The program's event authority, ["__event_authority"]. */
    eventAuthority: string;
    /** The wallet's associated token account of the mint: what a buy pays from and a sell pays into. */
    walletToken: string;
}
/** The accounts of a trade (SideMarketTradeAccounts), or null when an input is not an address. */
export declare function sideMarketTradeAccounts(input: {
    programId: string;
    market: string;
    wallet: string;
    mint: string;
}): Promise<SideMarketTradeAccounts | null>;
/** The program's signed delta on an outcome's book for a trade of `shares` (base units): buy YES +, sell YES -, buy NO -, sell NO +. */
export declare function sideMarketDelta(side: SideMarketSide, action: SideMarketAction, shares: bigint): bigint;
/** What a cleared trade transaction must be. */
export interface BetExpectation {
    /** The side_market program (SIDE_MARKET_PROGRAM_IDS for the market's cluster, or the caller's own). */
    programId: string;
    /** The market's operator: its fee payer, open_ticket's operator and trade's payer. */
    operator: string;
    /** The wallet that signs it: the trader. */
    trader: string;
    /** The market's USDC mint. */
    mint: string;
    /** The Market account (re-derived from its competition id where that can be read). */
    market: string;
    /** The trade the clearance built (its quote, the limit the body's). */
    quote: Pick<SideMarketQuote, 'outcome_id' | 'side' | 'action' | 'shares_base_units' | 'delta' | 'limit_base_units'>;
    /**
     * The caller's own bound, fee included: a buy pays at most this, a sell receives at least this (base units). Pass a
     * number of your own (your limit, or a budget plus slippage: budgetLimit): the quote's limit here checks the server
     * against itself.
     */
    limit: string | bigint;
    /** Whether the clearance says it opens the wallet's ticket (a first buy); absent: either. */
    opensTicket?: boolean;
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
export declare function betTransactionIssue(wire: Uint8Array, e: BetExpectation): Promise<string | null>;
/** What the program's Config and the market's own account say, read over a Solana RPC. */
export interface SideMarketChainFacts {
    operator: string;
    /** The Config's mint (the market's, which must be the same). */
    mint: string;
    /** The competition id the Market account holds, from which its address was re-derived. */
    competitionId: string;
}
/**
 * The program's Config (its operator and mint) and the Market account at `market` read over `rpc`, the market's address
 * re-derived from the competition id it holds. Throws a SignerError naming what does not hold (an account missing, owned
 * by another program, not a Config or a Market, a market of another mint or at another address).
 */
export declare function readSideMarketChain(input: {
    rpc: string;
    programId: string;
    market: string;
    fetch?: FetchLike;
    signal?: AbortSignal;
}): Promise<SideMarketChainFacts>;
/** The routes of SideMarketRoutes a caller reaches (the admin desk's dropped). */
type MarketRoute = Exclude<keyof SideMarketRoutes, `${string} /api/admin/${string}`>;
type Res<K extends MarketRoute> = Promise<SideMarketRoutes[K]['response']>;
/** A wallet's balances and how to fund it, as GET .../market/me answers them. */
export type SideMarketFundingView = Pick<SideMarketMeResponse, 'wallet' | 'wallets' | 'balances' | 'funding' | 'faucet'>;
/** What trade takes: the trade, the signer and how far to trust the answers. */
export interface BetOptions extends CallOptions {
    /**
     * The trading wallet, able to sign transactions and holding the USDC a buy pays: any Solana wallet whose keypair you
     * hold, on your account or not. Its signature on the trade is what proves it is yours, so it needs no adding first.
     * Once a bet from a wallet no account holds lands, make.fun adds it to your account as a registered wallet when your
     * key may edit the profile; without that the bet lands all the same and nothing is added. A wallet another account
     * holds bets too, and stays that account's.
     */
    signer: Pick<Signer, 'address' | 'signTransaction'>;
    outcome_id: number;
    side: SideMarketSide;
    action: SideMarketAction;
    /** The shares to buy or sell (base units: 1,000,000 is one share). Exactly one of this and usdc_base_units. */
    shares_base_units?: string;
    /** A buy: what to spend, fee included; a sell: what to raise (base units). Quoted into shares first. */
    usdc_base_units?: string;
    /**
     * Your own limit, fee included (base units): a buy pays at most this, a sell receives at least this. Absent: a buy by
     * usdc_base_units is bound by that budget plus slippage_ppm; any other trade (by shares, or a sell) takes the quote's
     * suggested limit (1% off the quote), a bound the server sets (checked.limit_from 'quote').
     */
    limit_base_units?: string;
    /**
     * A buy by usdc_base_units with no limit_base_units: how far over the budget it may pay, in parts per million (default
     * 10,000, 1%): it pays at most ceil(usdc_base_units * (1 + slippage_ppm / 1,000,000)). A whole number from 0 to
     * 1,000,000; any other trade refuses it.
     */
    slippage_ppm?: number;
    /** A Solana RPC URL of the market's cluster: the operator is read from the program's Config and the market re-derived from its account. Absent: the clearance's fee payer and the market GET .../market names. */
    rpc?: string;
    /** The fetch the RPC is read with (default the global one). */
    rpcFetch?: FetchLike;
    /** The side_market program, in place of SIDE_MARKET_PROGRAM_IDS' for the market's cluster. */
    program_id?: string;
}
/** What trade checked before signing: the program, the market, the operator and where each came from. */
export interface BetCheck {
    program_id: string;
    market: string;
    /** chain: re-derived from the Market account's competition id over `rpc`; api: GET .../market's chain.address. */
    market_from: 'chain' | 'api';
    operator: string;
    /** config: the program's Config over `rpc`; clearance: the clearance's fee payer. */
    operator_from: 'config' | 'clearance';
    opens_ticket: boolean;
    /** The trade as cleared (its limit_base_units the trade's own limit, within limit_base_units below). */
    quote: SideMarketQuote;
    /** The bound the trade's limit was held to: a buy's most paid, a sell's least received, fee included (base units). */
    limit_base_units: string;
    /**
     * Where that bound came from. caller: your limit_base_units. budget: a buy's usdc_base_units plus slippage_ppm.
     * quote: the quote's suggested limit, the server's own number (a trade by shares, or a sell, with no
     * limit_base_units): the price is then bound only by what make.fun quoted.
     */
    limit_from: BetLimitSource;
}
/** Where a trade's price bound came from (BetCheck.limit_from). */
export type BetLimitSource = 'caller' | 'budget' | 'quote';
/** A buy's slippage over its USDC budget when the caller names none: 10,000 ppm, 1%. */
export declare const DEFAULT_SLIPPAGE_PPM = 10000;
/** A buy budget's bound: ceil(usdc * (1 + slippage_ppm / 1,000,000)) base units. */
export declare function budgetLimit(usdcBaseUnits: string | bigint, slippagePpm?: number): bigint;
/** trade's answer: the relay's, with what was checked. */
export type PlacedBet = SideMarketSubmitResponse & {
    checked: BetCheck;
};
export interface MarketResource {
    /** Markets trading or upcoming, a page. */
    list(query?: PageQuery, options?: CallOptions): Res<'GET /api/markets'>;
    /** Every market trading or upcoming, page after page. */
    iterate(query?: PageQuery, options?: CallOptions): AsyncGenerator<SideMarketSummary, void, undefined>;
    get(slug: string, options?: CallOptions): Res<'GET /api/competitions/:slug/market'>;
    history(slug: string, query?: SideMarketHistoryQuery, options?: CallOptions): Res<'GET /api/competitions/:slug/market/history'>;
    quote(slug: string, body: SideMarketQuoteBody, options?: CallOptions): Res<'POST /api/competitions/:slug/market/quote'>;
    /** The trade transaction, built with no signature in it, and its clearance token (the `bet` scope): check it (betTransactionIssue) before signing first. */
    prepareTrade(slug: string, body: SideMarketClearanceBody, options?: CallOptions): Res<'POST /api/competitions/:slug/market/trades/clearance'>;
    /** The signed trade relayed, sent once: no answer or a 5xx throws BetOutcomeUnknownError (it may have landed: read positions first). */
    submitTrade(slug: string, body: SideMarketSubmitBody, options?: CallOptions): Res<'POST /api/competitions/:slug/market/trades/submit'>;
    /** A wallet's ticket, positions, PnL, trades, balances and funding on one market (`wallet`: any wallet you bet from, on your account or not; `wallets` lists your account's own, `ticket_wallets` the wallets not on it from which your account holds a ticket there: a ticket names the account that last submitted from its wallet). Its ticket, positions and trades are answered only for one of `wallets` or `ticket_wallets`; any other wallet answers its balances and funding alone (`client.wallets.register` adds one you hold by its signature). */
    positions(slug: string, query?: SideMarketMeQuery, options?: CallOptions): Res<'GET /api/competitions/:slug/market/me'>;
    /** Every position across markets: your account's wallets', and every ticket naming your account from a wallet not on it (a ticket names the account that last submitted from its wallet). */
    portfolio(options?: CallOptions): Res<'GET /api/me/markets'>;
    /** How to fund a wallet for a market: its balances, the Solana Pay link and message, and the faucet where it runs. */
    funding(slug: string, query?: SideMarketMeQuery, options?: CallOptions): Promise<SideMarketFundingView>;
    /** Test USDC to a wallet, on your account or not (devnet and localnet, where make.fun runs the faucet). */
    faucet(body: SideMarketFaucetBody, options?: CallOptions): Res<'POST /api/market/faucet'>;
    /**
     * One trade, signed by `signer`: the quote (when it trades a USDC amount, or names no limit), prepareTrade, the cleared
     * transaction checked before the signer sees it (betTransactionIssue against the quote, your bound on its price, the
     * pinned program and the operator; both signature slots empty), the signature, the first, then submitTrade with what
     * the signer returned and the clearance token (make.fun's operator signs last). The bound is limit_base_units, else on a buy by
     * usdc_base_units that budget plus slippage_ppm (default 1%), else the quote's own limit: checked.limit_from says
     * which. A transaction that is not exactly that trade throws SignerError, nothing signed or sent; a refusal of the API
     * throws its MakefunError (a SideMarketProblem in its body). One clearance, submitted once: a refusal is never answered
     * by clearing or submitting again. On 409 clearance_used the clearance was submitted once already and its trade may
     * have landed: read positions before you trade again. A submit with no answer or a 5xx (502 relay_failed) throws
     * BetOutcomeUnknownError: it may have landed, so read positions before you trade again. 409 clearance_expired (it
     * lapsed unsent) and 409 blockhash_invalid (signed on a blockhash the cluster does not hold valid) alone mean it never
     * landed.
     */
    trade(slug: string, options: BetOptions): Promise<PlacedBet>;
}
export declare function marketResource(client: MakefunClient): MarketResource;
export {};
//# sourceMappingURL=market.d.ts.map