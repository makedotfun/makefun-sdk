import type { EscrowWindows, SolanaCluster } from './chain.js';
import type { BoardCategory, CompetitionClose } from './competitions.js';
import type { CheckStatus, ProblemRetry, ProposalCheckId } from './entry.js';
import type { ApiError, CompetitionStatus, Page, Visibility } from './shared.js';
export type ProposalStatus = 'draft' | 'checking' | 'needs_fix' | 'ready' | 'in_review' | 'approved' | 'rejected' | 'withdrawn' | 'expired' | 'held' | 'setup_requested';
export type ProposalStage = 'draft' | 'checking' | 'fix_needed' | 'setup_requested' | 'in_review' | 'listed' | 'returned' | 'withdrawn' | 'expired' | 'held';
export type ProposalScoringSetBy = 'sponsor' | 'house';
export interface ProposalSetup {
    brief: string;
    examples: string | null;
    kind?: string;
    runtimes?: string[];
    requested_at: string;
    note: string | null;
    noted_at: string | null;
    outcome: 'finished' | 'returned' | 'withdrawn' | null;
    ended_at: string | null;
    template: string | null;
    rules_reviewed_at?: string | null;
    feed?: true;
    set_by?: 'service';
}
export interface ProposalCheckResult {
    check: ProposalCheckId;
    status: CheckStatus;
    reason: string;
    fix: string | null;
}
export interface ProposalRejectionReason {
    check: ProposalCheckId;
    reason: string;
    fix?: string;
}
export interface ProposalRejection {
    type: string;
    title: string;
    status: number;
    detail: string;
    checks: ProposalCheckResult[];
    decided_at: string;
    proposal: string;
}
export interface ProposalProblem extends ApiError {
    type: string;
    title: string;
    status: number;
    detail: string;
    instance: string;
    proposal_id: string;
    checks: ProposalCheckResult[];
    retry: ProblemRetry;
    success: false;
}
export interface SponsorTermsClause {
    id: string;
    title: string;
    text: string;
}
export interface SponsorTerms {
    version: string;
    status: 'draft' | 'final';
    counsel_reviewed: boolean;
    title: string;
    summary: string;
    notice: string | null;
    clauses: SponsorTermsClause[];
}
export interface SponsorShareLeastFee {
    creator_percent: number;
    min_entry_fee_usd: number;
}
export interface SponsorChallengeWindowTier {
    up_to_usd: number | null;
    seconds: number;
}
export interface SponsorChallengeWindowLimits {
    tiers: SponsorChallengeWindowTier[] | null;
    floor_seconds: number | null;
}
export interface SponsorLimits {
    min_prize_usd: number | null;
    max_prize_usd: number | null;
    min_allowance_usd?: number | null;
    max_allowance_usd?: number | null;
    build_key_per_entrant_usd?: number;
    allowance_closed?: string | null;
    max_creator_percent?: number;
    min_creator_percent?: number;
    creator_cut_percent?: number;
    creator_share_closed?: string | null;
    review_hours: number;
    min_entries_hours?: number;
    max_start_hours?: number | null;
    auto_list_lead_minutes?: number | null;
    self_setup_lead_minutes?: SelfSetupLeadMinutes | null;
    hand_judged?: true;
    max_run_hours?: number;
    ready_templates?: SponsorReadyTemplate[];
    min_pot_fee_multiple?: number;
    min_entry_fee_usd?: number;
    min_entry_fee_by_creator_percent?: SponsorShareLeastFee[];
    measure_rules?: 0 | 1;
    commit_window_seconds?: number;
    max_blind_rounds?: number;
    default_blind_rounds?: number;
    min_blind_round_minutes?: number;
    min_blind_rounds?: number;
    max_open: number;
    max_per_day: number;
    mint: string;
    cluster: SolanaCluster;
    schedule?: 'house' | 'test-windows';
    final_start_after_deadline_seconds?: number;
    dataset_scale?: number;
    escrow_windows?: EscrowWindows | null;
    challenge_window?: SponsorChallengeWindowLimits;
    creator_payout?: 'balance' | 'wallet';
    fee_house_percent?: number;
    fee_model?: 'total' | 'beside';
    entry_fee_closed?: string | null;
    no_deadline_available?: boolean;
    acts?: SponsorActOffer[];
    claim_cost_lamports?: string;
}
export interface SelfSetupLeadMinutes {
    text: number | null;
    image: number | null;
    code?: number;
}
export declare const CODE_SELF_SETUP_WORDS: Readonly<{
    prepares: "make.fun writes and checks its hidden tests by itself";
    waiting: "make.fun writes and checks its hidden tests by itself next";
    writing: "make.fun is writing the hidden tests";
    listing: "its hidden tests are ready and it is being listed";
    failed: "make.fun could not prepare its hidden tests by itself: the make.fun team reviews it until its entries were due to open, and the whole deposit comes back if it is not listed by then";
    listedOnceFunded: "once its funding lands and make.fun has written and checked its hidden tests by itself, with no review (once make.fun's content policy clears its text)";
    preparing: "being prepared: the reward is in escrow, make.fun writes and checks its hidden tests by itself, then it is listed with no review";
}>;
export declare const HAND_JUDGED_SETUP_WORDS: Readonly<{
    prepares: "make.fun reads a judge for one text or one picture from it and prepares it by itself, else the make.fun team reviews it";
    preparing: "make.fun is preparing the judge it read from it by itself";
    failed: "make.fun could not read and prepare a judge for one text or one picture from it by itself, so the make.fun team reviews it";
    listedOnceFunded: "once its funding lands and make.fun has read a judge for one text or one picture from it and prepared it by itself, with no review (written by hand)";
    stage: "being prepared: the reward is in escrow, make.fun prepares the judge it reads from your brief by itself, then it is listed with no review";
}>;
export interface SponsorReadyTemplate {
    template: string;
    label: string;
    offered: boolean;
    finals: ProposalSuggestionFinal[];
    platforms?: string[];
}
export interface ProposalSuggestionFinal {
    dataset: string;
    final_hours: number;
    max_duration_hours: number | null;
}
export interface SponsorTermsResponse {
    terms: SponsorTerms;
    sha256: string;
    match?: SponsorMatchTerms | null;
    limits: SponsorLimits;
    suggest: SponsorSuggestFacts;
    intake_open: boolean;
}
export interface SponsorMatchTerms {
    percent: number;
    max_usd: number;
}
export interface SponsorProposalCreateBody {
    proposal: Record<string, unknown>;
    wallet?: string;
    suggestion?: {
        id: string;
        option: string;
    };
}
export interface SponsorProposalPatchBody {
    proposal?: Record<string, unknown>;
    wallet?: string;
}
export interface ProposalDepositBody {
    terms_version?: string;
    sol_top_up?: {
        max_deduct_base_units: string;
    };
}
export interface ProposalChecksBody {
    sol_top_up?: true;
}
export interface ProposalSubmitBody {
    transaction: string;
}
export type ProposalNextAction = 'edit' | 'run_checks' | 'fix' | 'request_setup' | 'accept_terms' | 'deposit' | 'submit_deposit' | 'withdraw' | 'wait' | 'propose_again' | 'link_wallet' | 'create';
export interface ProposalNextStep {
    action: ProposalNextAction;
    method: 'GET' | 'POST' | 'PATCH';
    href: string;
    until?: string;
    why: string;
    if_no_result?: string;
    transaction?: string;
    last_valid_block_height?: string;
}
export interface ProposalDepositFacts {
    proposal: string;
    vault: string;
    mint: string;
    decimals: number;
    total_base_units: string;
    bundle_sha256: string | null;
    opens_at: string;
    submit_tx: string | null;
    explorer: string;
}
export type AllowanceStatus = 'pending' | 'held' | 'refund_owed' | 'refunded';
export interface SponsorProposalAllowance {
    usd: string;
    status: AllowanceStatus | null;
    spent_usd: string | null;
    refund_usd: string | null;
    refund_tx: string | null;
}
export interface ProposalDepositAllowance {
    usd: string;
    base_units: string;
    to: string;
    token_account: string;
}
export type BountyEndStage = 'open' | 'judging' | 'results_public' | 'result_posted' | 'paid' | 'refunded';
export interface BountyEndPlace {
    place: number | null;
    amount_usd: string;
    state: 'paid' | 'waiting' | 'forfeited' | 'void';
    paid_at: string | null;
}
export interface BountyEndReturn {
    kind: 'pool' | 'rest';
    amount_usd: string;
    at: string;
    tx: string;
}
export interface SponsorBountyEnd {
    stage: BountyEndStage;
    status: string | null;
    expected_at: string | null;
    result: {
        posted_at: string | null;
        tx: string;
        challenge_until: string | null;
    } | null;
    places: BountyEndPlace[];
    returned: BountyEndReturn[];
    refund_to: string | null;
    close?: CompetitionClose;
    can_end?: boolean;
}
export interface SponsorBountyEndResponse {
    competition: string;
    close: CompetitionClose;
    deadline: string;
    next: string;
}
export interface SponsorProposalSummary {
    id: string;
    competition_id: string;
    slug: string;
    title: string;
    status: ProposalStatus;
    stage: ProposalStage;
    review_deadline: string | null;
    delete_at?: string | null;
    creator_percent?: number;
    entry_fee_payers?: number;
    creator_earned_usd?: string;
    created_at: string;
    updated_at: string;
    auto_list?: boolean;
    self_setup?: ProposalSelfSetup | null;
    self_setup_media?: 'code';
    hand_written?: true;
}
export interface SponsorProposalView {
    id: string;
    competition_id: string;
    status: ProposalStatus;
    stage: ProposalStage;
    wallet: string;
    cluster: SolanaCluster;
    program_id: string;
    proposal: Record<string, unknown>;
    written_sha256?: string;
    scoring: {
        custom: boolean;
        set_by: ProposalScoringSetBy;
        setup: ProposalSetup | null;
    };
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        visibility: Visibility;
        bundle_sha256: string | null;
        blind_rounds?: number | null;
    };
    checks: ProposalCheckResult[];
    checked_at: string | null;
    terms: {
        accepted_version: string | null;
        accepted_at: string | null;
        current_version: string;
    };
    rules_sha256: string | null;
    review_deadline: string | null;
    deposit: ProposalDepositFacts | null;
    allowance?: SponsorProposalAllowance | null;
    decision: {
        approve_tx: string | null;
        close_tx: string | null;
        decided_at: string | null;
    };
    rejection: ProposalRejection | null;
    next_steps: ProposalNextStep[];
    delete_at?: string | null;
    creator_percent?: number;
    entry_fee_payers?: number;
    creator_earned_usd?: string;
    creator_payout?: 'balance' | 'wallet';
    match_usd?: number | null;
    created_at: string;
    updated_at: string;
    auto_list?: boolean;
    opens_on_listing?: true;
    end?: SponsorBountyEnd;
    self_setup?: ProposalSelfSetup;
    suggestion?: {
        id: string;
        option: string;
        recorded: boolean;
    };
    needs?: ProposalNeed[];
}
export type ProposalNeedId = 'x_authorize';
export interface ProposalNeed {
    need: ProposalNeedId;
    post_id: string;
    what: string;
    why: string;
    route: string;
}
export interface ProposalXAuthorizeBody {
    back?: string;
}
export interface ProposalXAuthorizeResponse {
    url: string;
    post_id: string;
}
export interface SponsorActOffer {
    act: 'github.pr_merged' | 'x.post' | 'x.like';
    label: string;
    field: {
        key: string;
        text: string;
        max_chars: number;
    };
    likes_read?: {
        reading: boolean;
        why: string | null;
    };
}
export type ProposalSelfSetupState = 'waiting' | 'writing' | 'drawing' | 'measuring' | 'proving' | 'listing' | 'failed';
export interface ProposalSelfSetup {
    state: ProposalSelfSetupState;
    since: string;
    media?: 'code';
}
export type ProposalSetupRequestResponse = SponsorProposalView;
export interface ProposalChecksResponse {
    proposal: SponsorProposalView;
    problem: ProposalProblem | null;
    rent_lamports?: string | null;
    wallet_short?: ProposalWalletShort | null;
    sol_top_up?: ProposalSolTopUpAnswer;
}
export interface ProposalDepositSolTopUp {
    lamports: string;
    spare_lamports: string;
    deduct_base_units: string;
    deduct_usd: string;
    from: string;
    to: string;
    token_account: string;
    sol_usd: string;
    quoted_at: string;
}
export type ProposalSolTopUpRefusal = 'off' | 'not_needed' | 'price' | 'house' | 'mint';
export type ProposalSolTopUpAnswer = ({
    taken: true;
} & ProposalDepositSolTopUp) | {
    taken: false;
    why_not: {
        code: ProposalSolTopUpRefusal;
        detail: string;
    };
};
export interface ProposalWalletShort {
    wallet: string;
    mint: string;
    decimals: number;
    token_base_units: string | null;
    lamports: string | null;
}
export interface SponsorFundingWalletResponse {
    wallet: string | null;
    mint: string;
    decimals: number;
    token_base_units: string | null;
    lamports: string | null;
    need_lamports: string;
    deposit_ceiling?: SponsorDepositCeiling;
}
export interface SponsorDepositCeiling {
    per_deposit_usd: string;
    per_30d_usd: string;
    spent_usd: string;
    left_usd: string;
    window_days: number;
    frees_at: string | null;
}
export type ProposalDepositGateId = 'intake' | 'checks' | 'terms' | 'sanctions' | 'geo' | 'limits' | 'wallet' | 'final_overlap';
export interface ProposalDepositGate {
    gate: ProposalDepositGateId;
    status: CheckStatus;
    reason: string;
    fix: string | null;
}
export interface ProposalDepositProblem extends ProposalProblem {
    gates: ProposalDepositGate[];
}
export type ProposalChallengeWindowSource = 'operator' | 'policy' | 'schedule' | 'default' | 'config_floor' | 'program_floor';
export interface ProposalDepositChallengeWindow {
    seconds: number;
    source: ProposalChallengeWindowSource;
    config_floor_seconds: number;
}
export interface ProposalDepositResponse {
    proposal_id: string;
    transaction: string;
    fee_payer: string;
    curator: string;
    last_valid_block_height: string;
    proposal: string;
    vault: string;
    escrow: string;
    mint: string;
    decimals: number;
    total_base_units: string;
    allowance?: ProposalDepositAllowance | null;
    rules_sha256: string;
    bundle_sha256: string | null;
    written_sha256?: string;
    opens_at: string;
    review_deadline: string;
    opens_on_listing?: true;
    challenge_window_seconds?: number;
    challenge_window_source?: ProposalChallengeWindowSource;
    terms_version: string;
    gates: ProposalDepositGate[];
    checks: ProposalCheckResult[];
    submit: ProposalNextStep;
    rent_lamports?: string;
    sol_top_up?: ProposalSolTopUpAnswer;
}
export interface ProposalSubmitResponse {
    proposal_id: string;
    signature: string;
    commitment: 'confirmed';
    status: ProposalStatus;
    proposal: string;
    review_deadline: string;
    explorer: string;
}
export interface ProposalWithdrawResponse {
    proposal_id: string;
    transaction: string;
    fee_payer: string;
    proposal: string;
    sponsor_token_account: string;
    vault_base_units: string;
    last_valid_block_height: string;
    why: string;
}
export interface SponsorSuggestFacts {
    enabled: boolean;
    max_prompt_chars: number;
}
export interface SponsorIdea {
    id: string;
    title: string;
    prompt: string;
    category: BoardCategory;
    blanks?: string[];
}
export interface SponsorIdeasResponse {
    ideas: SponsorIdea[];
}
export interface ProposalSuggestBody {
    prompt: string;
    idea_id?: string;
}
export type ProposalSuggestionStatus = 'pending' | 'ready' | 'failed';
export interface ProposalSuggestionOption {
    id: 'a' | 'b' | 'c';
    title: string;
    summary: string;
    category: BoardCategory;
    scoring: {
        kind: string;
        label: string;
        how: string;
        ties?: string;
    };
    setup: 'ready' | 'self' | 'team';
    why: string;
    headline: {
        reward_pool_usd: number;
        places: number;
        entry_fee_usd: number | null;
        creator_percent: number | null;
        duration_hours: number;
        final_hours: number;
        run_hours: number;
        opens_in_hours: number;
        blind_rounds?: number | null;
        challenge_seconds?: number | null;
    };
    finals?: ProposalSuggestionFinal[];
    proposal: Record<string, unknown>;
    auto_list?: boolean;
    listing?: string;
    notes?: string[];
}
export interface ProposalSuggestionView {
    id: string;
    status: ProposalSuggestionStatus;
    prompt: string;
    poll: {
        url: string;
        retry_after_seconds: number;
    } | null;
    options: ProposalSuggestionOption[];
    unmet: string | null;
    problem: {
        code: string;
        message: string;
    } | null;
    amendable: string[];
    next_steps: ProposalNextStep[];
}
export interface SponsorRoutes {
    'GET /api/sponsor/terms': {
        response: SponsorTermsResponse;
    };
    'GET /api/sponsor/proposals': {
        query: {
            limit?: number | string;
            cursor?: string;
        };
        response: Page<SponsorProposalSummary>;
    };
    'POST /api/sponsor/proposals': {
        body: SponsorProposalCreateBody;
        response: SponsorProposalView;
    };
    'GET /api/sponsor/proposals/:id': {
        params: {
            id: string;
        };
        response: SponsorProposalView;
    };
    'PATCH /api/sponsor/proposals/:id': {
        params: {
            id: string;
        };
        body: SponsorProposalPatchBody;
        response: SponsorProposalView;
    };
    'POST /api/sponsor/proposals/:id/checks': {
        params: {
            id: string;
        };
        body: ProposalChecksBody;
        response: ProposalChecksResponse;
    };
    'POST /api/sponsor/proposals/:id/request-setup': {
        params: {
            id: string;
        };
        response: ProposalSetupRequestResponse;
    };
    'POST /api/sponsor/proposals/:id/deposit': {
        params: {
            id: string;
        };
        body: ProposalDepositBody;
        response: ProposalDepositResponse;
    };
    'POST /api/sponsor/proposals/:id/deposit/submit': {
        params: {
            id: string;
        };
        body: ProposalSubmitBody;
        response: ProposalSubmitResponse;
    };
    'POST /api/sponsor/proposals/:id/withdraw': {
        params: {
            id: string;
        };
        response: ProposalWithdrawResponse;
    };
    'POST /api/sponsor/proposals/:id/x-authorize': {
        params: {
            id: string;
        };
        body: ProposalXAuthorizeBody;
        response: ProposalXAuthorizeResponse;
    };
    'POST /api/sponsor/competitions/:slug/end': {
        params: {
            slug: string;
        };
        response: SponsorBountyEndResponse;
    };
    'GET /api/sponsor/activity': {
        response: SponsorActivityResponse;
    };
    'GET /api/sponsor/wallet': {
        response: SponsorFundingWalletResponse;
    };
    'GET /api/sponsor/ideas': {
        response: SponsorIdeasResponse;
    };
    'POST /api/sponsor/suggestions': {
        body: ProposalSuggestBody;
        response: ProposalSuggestionView;
    };
    'GET /api/sponsor/suggestions/:id': {
        params: {
            id: string;
        };
        response: ProposalSuggestionView;
    };
}
export type SponsorActivityKind = 'proposed' | 'setup_requested' | 'setup_finished' | 'setup_returned' | 'funded' | 'listed' | 'rejected' | 'withdrawn' | 'expired';
export interface SponsorActivityEvent {
    id: string;
    kind: SponsorActivityKind;
    at: string;
    proposal_id: string;
    title: string;
    competition_slug: string | null;
}
export interface SponsorActivityCounts {
    running: number;
    waiting: number;
}
export interface SponsorActivityResponse {
    counts: SponsorActivityCounts;
    events: SponsorActivityEvent[];
}
//# sourceMappingURL=proposal.d.ts.map