import type { SolanaCluster } from './chain.js';
import type { ApiError, ApiIssue, CompetitionStatus, Page, PageQuery } from './shared.js';
export type SideMarketStatus = 'off' | 'pending' | 'trading' | 'halted' | 'proposed' | 'final' | 'void' | 'closed';
export type SideMarketOutcomeKind = 'none' | 'field' | 'entry';
export type SideMarketOutcomeStatus = 'live' | 'scratched';
export type SideMarketFollows = 'entry' | 'entrant';
export type SideMarketHouse = 'excluded' | 'listed';
export interface SideMarketOutcomeIds {
    none: 0;
    field: 1;
    first_entry: 2;
}
export type SideMarketSide = 'yes' | 'no';
export type SideMarketAction = 'buy' | 'sell';
export type SideMarketVia = 'web' | 'api' | 'mcp' | 'direct' | 'house' | 'quoter';
export type SideMarketWindowKind = 'bounty' | 'race' | 'judging';
export type SideMarketValueKind = 'cash_out' | 'mark';
export type SideMarketHistoryRange = '1h' | '6h' | '1d' | 'all';
export type SideMarketBarCheck = 'no_account' | 'house' | 'staff' | 'no_wallet' | 'scope' | 'ticket_revoked';
export type SideMarketCheck = SideMarketBarCheck | 'not_your_wallet' | 'no_market' | 'no_outcome' | 'not_tradeable' | 'outcome_scratched' | 'not_trading' | 'outside_window' | 'bad_amount' | 'too_small' | 'crosses_zero' | 'insufficient_shares' | 'insufficient_usdc' | 'limit_exceeded' | 'clearance_used' | 'clearance_expired' | 'blockhash_invalid' | 'tx_mismatch' | 'not_signed' | 'chain_refused' | 'guard_failed' | 'guard_unverified' | 'relay_failed' | 'faucet_unavailable' | 'faucet_rate' | 'betting_paused';
export type SideMarketRuleKey = 'usdc' | 'yes_no' | 'windows' | 'scratch' | 'none_field' | 'fee' | 'resolution' | 'dispute' | 'void' | 'settlement' | 'house';
export interface SideMarketWindow {
    from: string;
    until: string;
}
export interface SideMarketSells {
    sells_now: boolean;
    sells_until: string | null;
}
export interface SideMarketWindowAt extends SideMarketWindow {
    kind: SideMarketWindowKind;
}
export interface SideMarketBrief {
    bounty: SideMarketWindow | null;
    race: SideMarketWindow | null;
    judging: SideMarketWindow | null;
    status: SideMarketStatus;
    trading_now: boolean;
    market: string;
}
export interface SideMarketEntry {
    submission_id: string;
    name: string;
    round: number;
    entrant: {
        handle: string;
        image: string | null;
    } | null;
    house?: true;
}
export interface SideMarketStanding {
    source: 'race' | 'board';
    rank: number | null;
    score: number | null;
}
export interface SideMarketStandingsAt {
    source: 'race';
    seq: number;
    t_ms: number;
}
export interface SideMarketChain {
    cluster: SolanaCluster;
    program_id: string;
    address: string | null;
    vault: string | null;
    mint: string;
    decimals: number;
    explorer: {
        program: string;
        market: string | null;
        vault: string | null;
    } | null;
}
export interface SideMarketRule {
    key: SideMarketRuleKey;
    title: string;
    text: string;
}
export type SideMarketReplacedTreatment = 'scratched' | 'final_pick' | 'none';
export interface SideMarketReplacedRule {
    treatment: SideMarketReplacedTreatment;
    entry_rule: string | null;
    tag: string;
    replaceable_note: string;
    scratched_note: string;
    both_note: string;
}
export interface SideMarketRules {
    format: 'agent-fun/side-market-rules/v1';
    rules: SideMarketRule[];
    caveat: string;
    replaced?: SideMarketReplacedRule;
}
export interface SideMarketTerms {
    seed_base_units: string;
    b_base_units: string | null;
    m_floor_ppm: number;
    fee_rate_ppm: number;
    lock_at: string;
    void_after: string;
    dispute_secs: number;
}
export interface SideMarketOutcome {
    outcome_id: number;
    kind: SideMarketOutcomeKind;
    status: SideMarketOutcomeStatus;
    tradeable: boolean;
    label: string;
    entry: SideMarketEntry | null;
    yes_ppm: number;
    no_ppm: number;
    yes_cents: number;
    no_cents: number;
    change_24h_ppm: number | null;
    volume_base_units: string;
    standing: SideMarketStanding | null;
    replaceable: boolean;
    replaced?: boolean;
    replaced_by_outcome_id?: number | null;
    scratch_value_ppm: number | null;
    listed_at: string;
    scratched_at: string | null;
}
export interface SideMarketResolution {
    winner_outcome_id: number;
    winner_label: string;
    winner_entry_name?: string | null;
    result_sha256: string;
    proposed_at: string;
    dispute_ends_at: string;
    final_at: string | null;
}
export declare function outcomeNameOf(label: string, entryName: string | null | undefined, text?: (s: string) => string): string;
export declare function winnerNameOf(r: Pick<SideMarketResolution, 'winner_label' | 'winner_entry_name'>, text?: (s: string) => string): string;
export interface SideMarketVoid {
    at: string;
    by: 'arbiter' | 'anyone';
}
export interface SideMarketLinks {
    market: string;
    history: string;
    quote: string;
    clearance: string;
    submit: string;
    me: string;
}
export type SideMarketListState = 'open' | 'settled';
export interface MarketsQuery extends PageQuery {
    state?: SideMarketListState;
}
export interface SideMarketSummary extends SideMarketSells {
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        deadline: string;
    };
    cluster?: SolanaCluster;
    status: SideMarketStatus;
    follows?: SideMarketFollows;
    house?: SideMarketHouse;
    trading_now: boolean;
    window: SideMarketWindowAt | null;
    next_window: SideMarketWindowAt | null;
    leader: {
        outcome_id: number;
        label: string;
        yes_ppm: number;
        yes_cents: number;
        entrant?: {
            handle: string;
            image: string | null;
        } | null;
        house?: true;
    } | null;
    leader_leads?: boolean;
    entries: number;
    volume_base_units: string;
    market: string;
    resolution?: SideMarketResolution | null;
    voided?: SideMarketVoid | null;
}
export interface SideMarketResponse extends SideMarketSells {
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        deadline: string;
    };
    competition_id?: string;
    status: SideMarketStatus;
    follows?: SideMarketFollows;
    house?: SideMarketHouse;
    trading_now: boolean;
    sentence: string;
    windows: {
        bounty: SideMarketWindow | null;
        race: SideMarketWindow | null;
        judging: SideMarketWindow | null;
    };
    window: SideMarketWindowAt | null;
    next_window: SideMarketWindowAt | null;
    chain: SideMarketChain;
    terms: SideMarketTerms;
    outcomes: SideMarketOutcome[];
    leader_outcome_id: number | null;
    favourite_outcome_id?: number | null;
    volume_base_units: string;
    resolution: SideMarketResolution | null;
    voided: SideMarketVoid | null;
    rules: SideMarketRules;
    links: SideMarketLinks;
    as_of: {
        at: string;
        slot: string | null;
    };
    standings_at?: SideMarketStandingsAt | null;
}
export interface SideMarketHistoryQuery {
    range?: SideMarketHistoryRange;
    since?: string;
}
export interface SideMarketHistoryPoint {
    t: number;
    p: number;
}
export interface SideMarketHistoryResponse {
    range: SideMarketHistoryRange;
    series: {
        outcome_id: number;
        points: SideMarketHistoryPoint[];
    }[];
}
export interface SideMarketBet {
    id: string;
    at: string;
    bettor: {
        handle: string;
        image: string | null;
    } | null;
    house: boolean;
    action: SideMarketAction;
    side: SideMarketSide;
    outcome: {
        outcome_id: number;
        kind: SideMarketOutcomeKind;
        label: string;
        entry: {
            name: string;
            entrant: {
                handle: string;
                image: string | null;
            } | null;
            house?: true;
        } | null;
        replaced?: boolean;
    };
    shares_base_units: string;
    cash_base_units: string;
    price_ppm: number;
}
export interface SideMarketBetsResponse {
    items: SideMarketBet[];
    next_cursor: string | null;
}
export interface SideMarketFeedBet extends SideMarketBet {
    market: {
        slug: string;
        title: string;
    };
}
export type SideMarketFeedResponse = Page<SideMarketFeedBet>;
export interface SideMarketQuoteBody {
    outcome_id: number;
    side: SideMarketSide;
    action: SideMarketAction;
    usdc_base_units?: string;
    shares_base_units?: string;
}
export interface SideMarketQuote {
    outcome_id: number;
    side: SideMarketSide;
    action: SideMarketAction;
    shares_base_units: string;
    delta: string;
    cash_base_units: string;
    fee_base_units: string;
    total_base_units: string;
    avg_price_ppm: number;
    avg_price_cents: number;
    price_before_ppm: number;
    price_after_ppm: number;
    price_after_cents: number;
    to_win_base_units: string | null;
    limit_base_units: string;
    sell_pricing?: string;
}
export interface SideMarketCheckResult {
    check: SideMarketCheck;
    status: number;
    reason: string;
    fix: string | null;
}
export interface SideMarketClearanceBody {
    outcome_id: number;
    side: SideMarketSide;
    action: SideMarketAction;
    shares_base_units: string;
    limit_base_units: string;
    wallet: string;
}
export interface SideMarketClearanceResponse {
    transaction: string;
    clearance: string;
    fee_payer: string;
    wallet: string;
    last_valid_block_height: string;
    opens_ticket: boolean;
    quote: SideMarketQuote;
    checks: SideMarketCheckResult[];
    submit: {
        method: 'POST';
        href: string;
    };
}
export interface SideMarketSubmitBody {
    transaction: string;
    clearance: string;
}
export interface SideMarketTradeRecord {
    signature: string;
    ix_index: number;
    at: string;
    slot: string;
    wallet: string;
    outcome_id: number;
    side: SideMarketSide;
    action: SideMarketAction;
    shares_base_units: string;
    cash_base_units: string;
    fee_base_units: string;
    avg_price_ppm: number;
    via: SideMarketVia;
    explorer: string | null;
}
export interface SideMarketPosition {
    outcome_id: number;
    label: string;
    entry: SideMarketEntry | null;
    replaced?: boolean;
    side: SideMarketSide;
    shares_base_units: string;
    cost_base_units: string;
    avg_price_ppm: number;
    avg_price_cents: number;
    price_ppm: number;
    price_cents: number;
    value_base_units: string;
    value_kind: SideMarketValueKind;
    pnl_base_units: string;
    pnl_pct: number | null;
    realized_base_units: string;
    to_win_base_units: string;
    status: 'open' | 'scratched' | 'won' | 'lost' | 'void';
}
export interface SideMarketSubmitResponse {
    signature: string;
    commitment: 'confirmed' | 'finalized';
    trade: SideMarketTradeRecord;
    position: SideMarketPosition | null;
    first_trade: boolean;
    explorer: string | null;
}
export interface SideMarketFaucetOffer {
    method: 'POST';
    href: string;
    amount_base_units: string;
    cluster: Exclude<SolanaCluster, 'mainnet'>;
}
export interface SideMarketFunding {
    wallet: string;
    mint: string;
    decimals: number;
    balance_base_units: string;
    solana_pay: string;
    message: string;
    faucet: SideMarketFaucetOffer | null;
}
export interface SideMarketFundingFix extends SideMarketFunding {
    check: 'insufficient_usdc';
    needed_base_units: string;
    short_base_units: string;
}
export interface SideMarketBalances {
    wallet: string;
    usdc_base_units: string;
    sol_lamports: string;
}
export interface SideMarketProblem extends ApiError {
    type: 'about:blank';
    title: string;
    status: number;
    detail: string;
    instance: string;
    check: SideMarketCheck;
    checks: SideMarketCheckResult[];
    fix: SideMarketFundingFix | null;
    success: false;
    error: ApiIssue[];
}
export interface SideMarketBar {
    check: SideMarketBarCheck;
    reason: string;
    fix: string | null;
}
export interface SideMarketTicket {
    address: string;
    wallet: string;
    revoked: boolean;
    opened_sig: string | null;
    settled: {
        payout_base_units: string;
        signature: string;
        at: string;
        explorer: string | null;
    } | null;
}
export interface SideMarketTotals {
    cost_base_units: string;
    value_base_units: string;
    pnl_base_units: string;
    realized_base_units: string;
}
export interface SideMarketMeQuery {
    wallet?: string;
}
export interface SideMarketMeResponse extends SideMarketSells {
    competition: {
        slug: string;
    };
    status: SideMarketStatus;
    trading_now: boolean;
    user: {
        id: string;
        handle: string;
    };
    wallets: string[];
    ticket_wallets: string[];
    wallet: string | null;
    bar: SideMarketBar | null;
    ticket: SideMarketTicket | null;
    positions: SideMarketPosition[];
    totals: SideMarketTotals;
    trades: SideMarketTradeRecord[];
    balances: SideMarketBalances | null;
    funding: SideMarketFunding | null;
    faucet: SideMarketFaucetOffer | null;
}
export interface SideMarketPortfolioMarket extends SideMarketSells {
    competition: {
        slug: string;
        title: string;
    };
    cluster?: SolanaCluster;
    status: SideMarketStatus;
    follows?: SideMarketFollows;
    house?: SideMarketHouse;
    trading_now: boolean;
    wallet: string;
    ticket: SideMarketTicket;
    positions: SideMarketPosition[];
    totals: SideMarketTotals;
    market: string;
}
export interface SideMarketPortfolioResponse {
    wallets: string[];
    markets: SideMarketPortfolioMarket[];
    totals: SideMarketTotals;
}
export interface SideMarketFaucetBody {
    wallet: string;
}
export interface SideMarketFaucetResponse {
    cluster: Exclude<SolanaCluster, 'mainnet'>;
    wallet: string;
    mint: string;
    decimals: number;
    amount_base_units: string;
    created_token_account: boolean;
    balance_base_units: string;
    signature: string;
    explorer: string | null;
}
export interface SideMarketSettings {
    bounty_on: boolean;
    race_on: boolean;
    seed_usdc: string;
    fee_rate_ppm: number;
    quoter_budget_usdc: string;
    m_floor_ppm: number;
    follows: SideMarketFollows;
    house: SideMarketHouse;
}
export interface SideMarketSettingsBody {
    bounty_on?: boolean;
    race_on?: boolean;
    seed_usdc?: string;
    fee_rate_ppm?: number;
    quoter_budget_usdc?: string;
    m_floor_ppm?: number;
    follows?: SideMarketFollows;
    house?: SideMarketHouse;
}
export type SideMarketSettingsField = keyof SideMarketSettingsBody;
export type SideMarketSettingsCheck = 'bad_body' | 'unknown_field' | 'bad_type' | 'bad_amount' | 'out_of_range' | 'frozen' | 'no_race' | 'house_gate' | 'bad_liquidity' | 'quota_close';
export interface SideMarketSettingsCheckResult {
    check: SideMarketSettingsCheck;
    field: SideMarketSettingsField | null;
    status: number;
    reason: string;
    fix: string | null;
}
export interface SideMarketSettingsProblem {
    type: 'about:blank';
    title: string;
    status: number;
    detail: string;
    instance: string;
    check: SideMarketSettingsCheck;
    checks: SideMarketSettingsCheckResult[];
    success: false;
    error: ApiIssue[];
}
export interface SideMarketAdminResponse {
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        deadline: string;
    };
    settings: SideMarketSettings;
    seed_base_units: string;
    quoter_budget_base_units: string;
    updated_by: {
        id: string;
        handle: string;
    } | null;
    updated_at: string | null;
    race_window: SideMarketWindow | null;
    limits: {
        max_fee_rate_ppm: number;
        min_m_floor_ppm: number;
        max_m_floor_ppm: number;
    };
    status: SideMarketStatus;
    trading_now: boolean;
    windows: {
        bounty: SideMarketWindow | null;
        race: SideMarketWindow | null;
        judging: SideMarketWindow | null;
    };
    chain: SideMarketChain | null;
    quoter_spent_base_units: string;
    volume_base_units: string;
    tickets: number;
    can_halt: boolean;
    operator_note: string | null;
}
export interface SideMarketHaltBody {
    reason: string;
}
export interface SideMarketHaltResponse {
    status: 'halted';
    signature: string;
    explorer: string | null;
    halted_at: string;
}
export interface SideMarketRoutes {
    'GET /api/markets': {
        query: MarketsQuery;
        response: Page<SideMarketSummary>;
    };
    'GET /api/markets/bets': {
        query: PageQuery;
        response: SideMarketFeedResponse;
    };
    'GET /api/competitions/:slug/market': {
        params: {
            slug: string;
        };
        response: SideMarketResponse;
    };
    'GET /api/competitions/:slug/market/history': {
        params: {
            slug: string;
        };
        query: SideMarketHistoryQuery;
        response: SideMarketHistoryResponse;
    };
    'GET /api/competitions/:slug/market/bets': {
        params: {
            slug: string;
        };
        query: PageQuery;
        response: SideMarketBetsResponse;
    };
    'POST /api/competitions/:slug/market/quote': {
        params: {
            slug: string;
        };
        body: SideMarketQuoteBody;
        response: SideMarketQuote;
    };
    'POST /api/competitions/:slug/market/trades/clearance': {
        params: {
            slug: string;
        };
        body: SideMarketClearanceBody;
        response: SideMarketClearanceResponse;
    };
    'POST /api/competitions/:slug/market/trades/submit': {
        params: {
            slug: string;
        };
        body: SideMarketSubmitBody;
        response: SideMarketSubmitResponse;
    };
    'GET /api/competitions/:slug/market/me': {
        params: {
            slug: string;
        };
        query: SideMarketMeQuery;
        response: SideMarketMeResponse;
    };
    'GET /api/me/markets': {
        response: SideMarketPortfolioResponse;
    };
    'POST /api/market/faucet': {
        body: SideMarketFaucetBody;
        response: SideMarketFaucetResponse;
    };
    'GET /api/admin/competitions/:slug/side-market': {
        params: {
            slug: string;
        };
        response: SideMarketAdminResponse;
    };
    'POST /api/admin/competitions/:slug/side-market': {
        params: {
            slug: string;
        };
        body: SideMarketSettingsBody;
        response: SideMarketAdminResponse;
    };
    'POST /api/admin/competitions/:slug/side-market/halt': {
        params: {
            slug: string;
        };
        body: SideMarketHaltBody;
        response: SideMarketHaltResponse;
    };
}
//# sourceMappingURL=market.d.ts.map