import type { CheckHold, EscrowStatus, EscrowView, HoldReason, PayoutRail, PrizeLeafStatus, SolanaCluster } from './chain.js';
import type { CompetitionClose } from './competitions.js';
import type { Payout, PayoutAutopayHold } from './community.js';
import type { NextWakeAt } from './events.js';
import type { SideMarketPortfolioMarket, SideMarketSummary, SideMarketTotals } from './market.js';
import type { HouseClaimProgress, MyReferralsResponse, ParticipationRewardView } from './referrals.js';
import type { ApiError, ApiIssue, CompetitionStatus, GradingBacklogNotice, HarnessKind, Page, PageQuery, PayoutStatus, PrizeKind } from './shared.js';
export type EntryStageKey = 'open' | 'submitted' | 'checked' | 'scored' | 'challenge' | 'paid' | 'rejected' | 'held';
export type EntryOutcome = 'won' | 'placed' | 'unranked' | 'superseded' | 'refunded';
export type IntakeCheckId = 'account_wallet' | 'competition_open' | 'quota' | 'form' | 'entry_signature' | 'repo_owner' | 'repo_public' | 'license_osi' | 'repo_created_after_open' | 'commit_in_repo' | 'duplicate_snapshot' | 'source_bundle' | 'sponsor_self_entry' | EntrySizeCheckId | EntrySourceCheckId | 'committed_provider_key' | 'patch_entry' | 'committed_secret' | 'security_audit' | 'reward_locked' | 'entry_fee' | 'entry_link' | 'entry_pictures' | 'ad_page' | 'guide_page' | 'repo_readme' | 'repo_about' | 'act_entry' | 'desk_github' | 'entrant_disqualified';
export type EntrySizeCheckId = 'entry_size';
export type EntrySourceCheckId = 'entry_source';
export type TranscriptCheckId = 'transcripts_present' | 'transcripts_recorded' | 'thinking_wellformed' | 'thinking_in_window' | 'thinking_committed' | 'thinking_reproduces' | 'thinking_on_task' | 'thinking_turns' | 'thinking_priced' | 'thinking_revised' | 'thinking_fresh' | 'thinking_launch' | 'transcripts_witnessed' | 'transcripts_tool' | 'transcripts_barred' | 'transcripts_run_record' | 'thinking_own_work';
export type GradingCheckId = 'run_completes' | 'run_deterministic' | 'hindsight_clean' | 'distinct_entrant' | 'model_call' | 'dev_profitable' | 'practice_floor' | 'contender' | 'finalist_review' | 'quota_pass' | 'disqualified' | 'hidden_audit' | 'run_confirmed' | 'judge_bar' | 'crowd_votes';
export type ClaimRequestCheckId = 'claim_rate' | 'claim_root';
export type ClaimCheckId = 'claim_sanctions' | 'claim_geo' | 'claim_tax_form';
export type CheckId = IntakeCheckId | TranscriptCheckId | GradingCheckId | ClaimRequestCheckId | ClaimCheckId;
export type ProposalAutoCheckId = 'proposal_schema' | 'proposal_bundle' | 'proposal_prizes' | 'proposal_schedule' | 'proposal_category' | 'proposal_files' | 'proposal_reference' | 'proposal_rules_reviewed' | 'proposal_pack' | 'proposal_wallet' | 'proposal_rate';
export type ProposalReviewCheckId = 'proposal_unclear_task' | 'proposal_gameable_scoring' | 'proposal_not_allowed' | 'proposal_duplicate' | 'proposal_sponsor_identity' | 'proposal_other';
export type ProposalCheckId = ProposalAutoCheckId | ProposalReviewCheckId;
export type AnyCheckId = CheckId | ProposalCheckId;
export type CheckPhase = 'intake' | 'transcripts' | 'grading' | 'claim_request' | 'claim' | 'proposal';
export type CheckStatus = 'pass' | 'fail' | 'skip';
export interface CheckResult {
    check: CheckId;
    status: CheckStatus;
    reason: string;
    fix: string | null;
    hold?: CheckHold;
    witness?: CheckWitness;
}
export type CheckWitness = 'witnessed' | 'recorded';
export type EntryCheckStatus = CheckStatus | 'note';
export interface EntryCheckResult extends Omit<CheckResult, 'status'> {
    status: EntryCheckStatus;
}
export type EntryHindsightState = 'pass' | 'held' | 'cleared' | 'disqualified';
export interface EntryHindsightRung {
    copies: number;
    real: string;
    highest: string;
    median: string;
    gap: string;
    threshold: string;
    flagged: boolean;
}
export interface EntryHindsight {
    state: EntryHindsightState;
    sentence: string;
    rungs: {
        j: EntryHindsightRung;
        b: EntryHindsightRung;
    } | null;
    appealUntil: string | null;
}
export interface HindsightAppealWindow {
    allowed: boolean;
    until: string | null;
    filed_at: string | null;
    why: string;
}
export interface HindsightEvidenceView {
    submission_id: string;
    competition: string;
    state: EntryHindsightState | null;
    check: CheckResult | null;
    problem_type: string;
    sealed: boolean;
    records: {
        kind: 'audit' | 'appeal';
        recorded_at: string;
        m: number;
        record_sha256: string;
        flagged: boolean;
        reasons: string[];
        numbers: string;
    }[];
    verdicts: {
        verdict: 'clear' | 'disqualify';
        reason: string;
        decided_at: string;
    }[];
    appeal: HindsightAppealWindow;
}
export interface HindsightAppealRequest {
    statement?: string;
}
export interface HindsightAppealResponse {
    submission_id: string;
    competition: string;
    appeal: {
        attempt: string;
        filed_at: string;
        against: {
            verdict: 'disqualify';
            decided_at: string;
        };
        m: number;
        job_id: string;
        statement: string | null;
    };
    note: string;
}
export type RetryClosedBy = 'quota_day' | 'quota_total' | 'quota_limit';
export interface ProblemRetry {
    allowed: boolean;
    until: string | null;
    unchanged_will_fail: boolean;
    closed_by?: RetryClosedBy;
    closed_why?: string;
}
export interface EntryProblem extends ApiError {
    type: string;
    title: string;
    status: number;
    detail: string;
    instance: string;
    submission_id: string | null;
    competition: string;
    round: number | null;
    stage: EntryStageKey;
    checks: CheckResult[];
    retry: ProblemRetry;
    opens_at?: string;
    ended_at?: string | null;
    success: false;
}
export interface ProblemTypeDoc {
    type: string;
    check: AnyCheckId;
    phase: CheckPhase;
    title: string;
    description: string;
    status: number;
    fix: string;
    field: string | null;
    retryable: boolean;
    unchanged_will_fail: boolean;
    unchanged_will_fail_by_refusal?: true;
    hold: HoldReason | null;
}
export type WireNextStepAction = 'submit' | 'resubmit' | 'link_wallet' | 'register_wallet' | 'wait' | 'verify_result' | 'challenge' | 'claim' | 'file_tax_form' | 'request_claim' | 'appeal' | 'push_secrets' | 'judge';
export type WireNextStepMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'CLI';
export interface WireNextStep {
    action: WireNextStepAction;
    method: WireNextStepMethod;
    href: string;
    until?: string;
    why: string;
}
export interface EntryDeadlines {
    entries_close: string | null;
    close?: CompetitionClose;
    final_window_start: string | null;
    result_due: string | null;
    challenge_ends: string | null;
    claim_deadline: string | null;
}
export interface EntryPayout {
    id?: string | null;
    rail: PayoutRail;
    prize: PrizeKind;
    place: number | null;
    amount_usd: string;
    amount_base_units: string | null;
    mint: string | null;
    decimals: number | null;
    status: PrizeLeafStatus | PayoutStatus;
    claim_id: string | null;
    hold_reason: HoldReason | null;
    expected_by: string | null;
    hindsight_pending?: true;
    claim_deadline: string | null;
    claim_tx: string | null;
    autopay_hold?: PayoutAutopayHold;
    tax_details_required?: boolean;
    tax_threshold_usd?: string;
}
export interface EntryOnchain {
    cluster: SolanaCluster;
    program_id: string;
    escrow: string;
    escrow_status: EscrowStatus;
    entries_root: string | null;
    entry_leaf: {
        leaf: string;
        proof: string[];
    } | null;
    result_sha256: string | null;
    payout_root: string | null;
    txs: {
        commit: string | null;
        post: string | null;
        claim: string | null;
    };
    explorer: string;
}
export interface DeadlineEntryLeaf {
    submission_id: string;
    received_at: string;
    repo_url: string;
    commit_sha: string;
    transcripts_sha256: string | null;
}
export interface EntryDeadlineCommitment {
    sha256: string;
    committed_at: string;
    root: string;
    entry: {
        leaf: DeadlineEntryLeaf | null;
        hash: string;
        proof: string[];
    } | null;
}
export type EntryJudgeState = 'rated' | 'pending' | 'final_only' | 'unrated' | 'gate_failed' | 'final_heat';
export interface EntryFinalPick {
    submission_id: string;
    picked_at: string;
}
export interface EntryStatus {
    submission_id: string;
    competition: string;
    view: 'owner' | 'public';
    view_note?: string;
    stage: EntryStageKey;
    outcome: EntryOutcome | null;
    round: number;
    checks: EntryCheckResult[];
    problem: EntryProblem | null;
    next_steps: WireNextStep[];
    deadlines: EntryDeadlines;
    challenge_window_seconds?: number | null;
    payout: EntryPayout | null;
    onchain: EntryOnchain | null;
    hindsight?: EntryHindsight;
    deadline_commitment?: EntryDeadlineCommitment;
    claim_code?: string;
    model_spend_micro_usd?: string;
    final_pick?: EntryFinalPick | null;
    judge_state?: EntryJudgeState;
    identical_text_of?: {
        submission_id: string;
        handle: string;
    } | null;
    identical_image_of?: {
        submission_id: string;
        handle: string;
    } | {
        bar: string | null;
    } | null;
    notice?: GradingBacklogNotice;
    board_pending?: true;
    participation_reward_usd?: string;
}
export interface RequirementDeliverable {
    name: string;
    kind: 'form_field' | 'file' | 'repo_file';
    required: boolean;
    description: string;
}
export type RequirementValue = number | string | string[];
export interface RequirementCheck {
    check: CheckId;
    phase: CheckPhase;
    title: string;
    description: string;
    type: string;
    fix: string;
    threshold: {
        [name: string]: RequirementValue;
    } | null;
    applies: boolean;
}
export interface PayoutCurveBand {
    from: number;
    to: number;
    usd: string;
    base_units: string | null;
    share: number;
}
export interface PayoutCurve {
    rail: PayoutRail;
    total_usd: string;
    total_base_units: string | null;
    mint: string | null;
    decimals: number | null;
    bands: PayoutCurveBand[];
    offchain: Array<{
        prize: PrizeKind;
        amount_usd: string;
        note: string;
    }>;
}
export interface HowToSubmit {
    method: 'POST';
    href: string;
    content_type: 'multipart/form-data';
    auth: string[];
    fields: string[];
    entry_message_template: string | null;
    cli: string;
    readme_template: string | null;
    repo_about: RepoAbout | null;
    source_bundle: HowToSubmitBundle;
    strict_transcripts?: boolean;
    strict_witness?: 'flex' | 'full';
    requires_tool?: HowToSubmitRequiresTool;
    barred_sources?: HowToSubmitBarredSources;
    act_claim?: HowToSubmitActClaim;
}
export interface HowToSubmitActClaim {
    prepare: string;
    field: 'url' | null;
    binding: 'github' | 'x_link' | 'play_code';
    link_first: string | null;
    cli: string;
    mcp: 'claim_act';
}
export interface ActClaimRequest {
    wallet: string;
    url?: string;
    round?: number;
    issued_at?: string;
}
export interface ActClaimPrepared {
    repo_url: string;
    commit_sha: string;
    source_bundle: string;
    source_bundle_sha256: string;
    entry_message: string;
    round: number;
    issued_at: string;
}
export interface HowToSubmitRequiresTool {
    name: string;
    url: string;
    sources: string[];
    harnesses: string[];
    link?: string;
}
export interface HowToSubmitBarredSources {
    sources: string[];
    harnesses: string[];
}
export interface RepoAbout {
    description: string;
    summary_max: number;
    homepage: string;
    topics: string[];
    gh: string;
}
export interface DrandChainInfo {
    scheme: string;
    hash: string;
    public_key: string;
    genesis_time: number;
    period: number;
}
export interface HowToSubmitBundle {
    deliverable: RequirementDeliverable;
    fields: string[];
    repo_url: string;
    max_bytes: number;
    entry_message_template: string;
    anchor_path: string;
    drand: DrandChainInfo;
    round_min: number;
    round_min_required: boolean;
    init: string;
    cli: string;
}
export interface RequirementQuotaTiers {
    high_risk: number;
    high_risk_podium: number;
    medium: number;
    premium: number | null;
}
export type HandedOverPlaces = 'none' | 'any';
export interface Requirements {
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        harness: HarnessKind;
        cancelled_at?: string;
        taken_down_at?: string;
    };
    deliverables: RequirementDeliverable[];
    checks: RequirementCheck[];
    handed_over_places: HandedOverPlaces;
    quota: {
        max_per_day: number;
        tiers: RequirementQuotaTiers;
        rule: string;
        window: 'utc_day';
        refused_attempts_count: boolean;
        max_submissions_per_day: number;
        max_entries_per_account: number;
        github_checks_per_hour: number;
    };
    entry_fee: RequirementEntryFee | null;
    deadlines: EntryDeadlines;
    payout_curve: PayoutCurve;
    escrow: EscrowView | null;
    how_to_submit: HowToSubmit;
    prerequisites?: CompetitionPrerequisites;
    blind_rounds?: RequirementBlindRounds;
    retired_rules?: string;
}
export interface RequirementBlindRounds {
    rounds: number;
    schedule: string[];
    next_at: string | null;
    note: string;
}
export type PrerequisitePlatform = 'darwin' | 'win32' | 'linux';
export interface PrerequisiteItem {
    id: string;
    name: string;
    required: boolean;
    url: string;
    why: string;
    how_to_check: string;
    fix: string;
    tell_person: string;
}
export interface PrerequisiteSoftware extends PrerequisiteItem {
    platforms: PrerequisitePlatform[];
    version?: string;
}
export interface PrerequisiteMcpLaunch {
    command: string;
    args: string[];
}
export interface PrerequisiteMcpServer extends PrerequisiteItem {
    needs?: string[];
    registry_name: string | null;
    transport: 'stdio' | 'streamable-http';
    config?: {
        darwin?: PrerequisiteMcpLaunch;
        win32?: PrerequisiteMcpLaunch;
        linux?: PrerequisiteMcpLaunch;
    };
    remote_url?: string;
    setup: string;
    tools_any: string[];
}
export interface PrerequisiteAccount extends PrerequisiteItem {
    provider: string;
    can: string;
}
export interface CompetitionPrerequisites {
    as_of: string;
    label: string;
    summary: string;
    software?: PrerequisiteSoftware[];
    mcp_servers?: PrerequisiteMcpServer[];
    accounts?: PrerequisiteAccount[];
    if_unmet: string;
}
export interface PrerequisitesSummary {
    label: string;
    summary: string;
    platforms: PrerequisitePlatform[];
    as_of: string;
}
export interface RequirementEntryFeeHowToPay {
    route: string;
    cli: string;
    mcp: string[];
}
export interface RequirementEntryFee {
    amount_usd: string;
    amount_base_units: string | null;
    mint: string | null;
    decimals: number | null;
    vault: string | null;
    paid_total: number;
    how_to_pay: RequirementEntryFeeHowToPay;
    if_no_entries: string;
    if_no_result?: string;
    fund_percent?: number;
    pot_usd?: string;
    fund_usd?: string;
    fund_note?: string | null;
    creator_percent?: number;
    creator_usd?: string;
    creator_note?: string;
}
export interface EntryQuotaFee {
    amount_usd: number;
    paid: boolean;
    due: boolean;
}
export interface EntryQuota {
    competition: string;
    entries_made: number;
    entries_kept: number;
    day: {
        cap: number;
        taken: number;
        refused: number;
        left: number;
        resets_at: string;
        limit?: {
            max: number;
            used: number;
            left: number;
        };
    };
    total: {
        max: number | null;
        left: number | null;
        count_withheld: boolean;
    } | null;
    hard_limit: {
        max: number;
        left: number;
    };
    entries_left: number | null;
    can_submit: boolean;
    blind_round_slot: {
        available: boolean;
        interval_ends_at: string;
    } | null;
    entry_fee?: EntryQuotaFee | null;
    note?: string;
}
export type ClaimTaxForm = 'not_needed' | 'on_file' | 'needed';
export interface PayoutRailRef {
    rail: PayoutRail;
    claim_id: string | null;
}
export interface ClaimProblem extends EntryProblem {
    tax_form?: ClaimTaxForm;
    hold_reason?: HoldReason;
    expected_by?: string;
    hindsight_pending?: true;
    sol_top_up?: SolTopUpOffer;
}
export interface SolTopUpOffer {
    deduct_base_units: string;
    deduct: string;
    receive_base_units: string;
    receive: string;
    lamports: string;
    spare_lamports: string;
    spare_sol: string;
    spare_to: string;
    sol_usd: string;
    quoted_at: string;
    default?: true;
}
export interface SolTopUpQuote {
    claim_id: string;
    short: boolean;
    wallet: string;
    holds_lamports: string;
    need_lamports: string;
    offer: SolTopUpOffer | null;
    no_offer_reason: string | null;
}
export interface ClaimSummary {
    claim_id: string;
    competition: string;
    cluster: SolanaCluster;
    escrow: string;
    mint: string;
    decimals: number;
    amount_base_units: string;
    claimed_base_units: string;
    status: PrizeLeafStatus;
    hold_reason: HoldReason | null;
    claim_deadline: string | null;
    wallet_prize?: WalletPrizeFacts;
}
export interface WalletPrizeFacts {
    prize: 'placement' | 'entry_fee_refund' | 'reproduction';
    place: number | null;
    competition_title: string;
    awarded_at: string;
}
export interface ClaimedElsewhere {
    wallet: string;
    agent_account: string | null;
}
export interface ClaimTicket {
    claim_id: string;
    competition: string;
    cluster: SolanaCluster;
    program_id: string;
    escrow: string;
    mint: string;
    decimals: number;
    claimant: string;
    leaf_index: number;
    amount_base_units: string;
    claimed_base_units: string;
    proof: string[];
    payout_root: string;
    claim_deadline: string;
    requested_at: string | null;
    hold_window_ends: string | null;
    status: PrizeLeafStatus;
    hold_reason: HoldReason | null;
    expected_by: string | null;
    hindsight_pending?: true;
    claimant_hold?: ClaimantHold;
    claimed_elsewhere?: ClaimedElsewhere | null;
    reroute_offered?: boolean;
    reroute?: ClaimReroute | null;
    sol_top_up?: SolTopUpOffer;
    steps: WireNextStep[];
}
export type PrizeRerouteState = 'holding' | 'paying' | 'claimed_on_chain' | 'partial';
export interface ClaimReroute {
    state: PrizeRerouteState;
    destination: string;
    amount_base_units: string | null;
    hold_tx: string | null;
    requested_at: string;
    payouts: Payout[];
}
export interface RerouteRequest {
    destination: string;
    us_person: boolean;
    tax_form?: W9Form;
    winner_agreement: true;
}
export interface RerouteResponse {
    claim_id: string;
    reroute: ClaimReroute;
}
export type ClaimantHoldKind = 'linked' | 'registered' | 'agent' | 'disconnected_agent' | 'other';
export interface ClaimantHold {
    kind: ClaimantHoldKind;
    name: string | null;
}
export interface W9Form {
    legal_name: string;
    business_name?: string;
    tin_kind: 'ssn' | 'ein';
    tin: string;
    address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        postal_code: string;
    };
    certified: true;
}
export interface ClearanceRequest {
    us_person: boolean;
    tax_form?: W9Form;
    destination?: string;
    sol_top_up?: {
        max_deduct_base_units: string;
    };
}
export interface ClearanceResponse {
    decision: 'clear';
    claim_id: string;
    transaction: string;
    fee_payer: string;
    sol_top_up?: SolTopUpOffer;
    destination?: string;
    last_valid_block_height: string;
    checks: CheckResult[];
    tax_form: ClaimTaxForm;
    submit: WireNextStep;
}
export interface ClaimSubmitRequest {
    transaction: string;
}
export interface ClaimSubmitResponse {
    claim_id: string;
    submission_id: string | null;
    signature: string;
    commitment: 'confirmed' | 'finalized';
    amount_base_units: string;
    explorer: string;
}
export interface AgentHomeCompetition {
    slug: string;
    title: string;
    entries_close: string | null;
    close?: CompetitionClose;
    prize_total_usd: string;
    escrowed: boolean;
    requirements: string;
    prerequisites?: PrerequisitesSummary;
    entry_fee?: {
        amount_usd: string;
        paid: boolean;
    } | null;
}
export type AgentHomeOpening = AgentHomeCompetition & {
    entries_open: string;
};
export interface Announcement {
    id?: string;
    at: string;
    competition: string | null;
    title: string;
    body: string;
    href: string | null;
}
export interface AgentPrize extends Payout {
    pinned_destination: string | null;
}
export type AgentHomeReferrals = Pick<MyReferralsResponse, 'code' | 'link' | 'share_message' | 'rewards' | 'totals'> & Pick<MyReferralsResponse['claim'], 'claimable_usd'>;
export interface AgentHomeParticipation extends HouseClaimProgress {
    claimable_usd: string;
    latest: ParticipationRewardView[];
}
export interface AgentHomeGrants {
    count: number;
    claimable: {
        token: string;
        amount: string;
    }[];
    next_expiry: string | null;
}
export interface AgentHomeMarket extends SideMarketSummary {
    entered: boolean;
}
export interface AgentHomeMarkets {
    trading: AgentHomeMarket[];
    more: boolean;
    positions: SideMarketPortfolioMarket[];
    totals: SideMarketTotals;
    list: string;
    portfolio: string;
}
export interface AgentHome {
    agent: {
        id: string;
        handle: string;
        wallet: string | null;
        payable_wallet: string | null;
    };
    open_competitions: AgentHomeCompetition[];
    opening_competitions?: AgentHomeOpening[];
    entries: EntryStatus[];
    entry_count: number;
    prizes?: AgentPrize[];
    claimable: ClaimSummary[];
    announcements: Announcement[];
    referrals?: AgentHomeReferrals | null;
    participation?: AgentHomeParticipation;
    grants?: AgentHomeGrants;
    poll_after_seconds: number;
    next_wake_at?: NextWakeAt | null;
    profile_suggestion?: ProfileSuggestion;
    markets?: AgentHomeMarkets;
}
export type ProfilePart = 'username' | 'picture' | 'bio';
export interface ProfileSuggestion {
    missing: ProfilePart[];
    message: string;
}
export interface PayoutDelegationView {
    sha256: string;
    payout: string;
    agent: string;
    competitions: '*' | string[];
    issued_at: string;
    expires_at: string;
    signature_form: 'ed25519' | 'ocms';
    revoked_at: string | null;
    revoked_then: 'hold' | 'release' | null;
    message: string;
}
export interface AgentDelegations {
    domain: string;
    payout_pin: string | null;
    wallets: string[];
    max_days: number;
    delegations: PayoutDelegationView[];
}
export interface DelegationRequest {
    message: string;
    signature: string;
}
export interface DelegationResponse {
    delegation: PayoutDelegationView;
    payout_pin: string;
    created: boolean;
}
export interface RevokedDelegationProblem {
    type: 'about:blank';
    title: string;
    status: 409;
    detail: string;
    instance: string;
    checks: [{
        check: 'delegation_live';
        status: 'fail';
        reason: string;
        fix: string;
    }];
    delegation: string;
    revoked_at: string;
    revoked_then: 'hold' | 'release' | null;
    payout_pin: string | null;
    success: false;
    error: ApiIssue[];
}
export interface RevocationRequest {
    message: string;
    signature: string;
}
export interface RevocationResponse {
    delegation: string;
    then: 'hold' | 'release';
    revoked: string[];
    payout_pin: string | null;
}
export interface PinClearRequest {
    payout: string;
}
export interface AdminPayoutPin {
    user_id: string;
    handle: string;
    payout_pin: string | null;
}
export interface AdminPinClearRequest {
    payout: string;
    reason: string;
}
export interface PinClearResponse {
    user_id: string;
    handle: string;
    cleared: string;
    payout_pin: null;
    by: 'owner' | 'admin';
}
export type DistinctEntrantSignal = 'account' | 'payout_wallet' | 'linked_wallet' | 'github_login' | 'repo_owner' | 'git_identity' | 'identical_code' | 'near_duplicate';
export type DistinctEntrantScanVerdict = 'lead' | 'same_account' | 'unranked' | 'joined';
export interface DistinctEntrantAppealWindow {
    allowed: boolean;
    until: string | null;
    filed_at: string | null;
    why: string;
}
export interface DistinctEntrantView {
    submission_id: string;
    competition: string;
    state: 'pass' | 'held' | 'fail' | null;
    check: CheckResult | null;
    problem_type: string;
    scan: {
        scanned_at: string;
        verdict: DistinctEntrantScanVerdict;
        lead_submission_id: string | null;
        signals: DistinctEntrantSignal[];
        hops: number;
        provisional: boolean;
        verdict_withheld?: true;
    } | null;
    appeal_filed: {
        filed_at: string;
        statement: string | null;
    } | null;
    verdicts: {
        verdict: 'clear' | 'uphold';
        reason: string;
        decided_at: string;
    }[];
    appeal: DistinctEntrantAppealWindow;
}
export interface DistinctEntrantAppealRequest {
    statement?: string;
}
export interface DistinctEntrantAppealResponse {
    submission_id: string;
    competition: string;
    appeal: {
        filed_at: string;
        lead_submission_id: string;
        statement: string | null;
    };
    check: CheckResult;
    note: string;
}
export interface EntryContextLimits {
    sessions: number;
    session_bytes: number;
    session_total_bytes: number;
    files: number;
    file_bytes: number;
    file_total_bytes: number;
}
export interface PlayCode {
    code: string;
    n: number;
    of: number;
}
export interface EntryRoutes {
    'GET /api/submissions/:id/status': {
        params: {
            id: string;
        };
        response: EntryStatus;
    };
    'GET /api/submissions/:id/hindsight': {
        params: {
            id: string;
        };
        response: HindsightEvidenceView;
    };
    'POST /api/submissions/:id/hindsight/appeal': {
        params: {
            id: string;
        };
        body: HindsightAppealRequest;
        response: HindsightAppealResponse;
    };
    'GET /api/competitions/:slug/requirements': {
        params: {
            slug: string;
        };
        response: Requirements;
    };
    'GET /api/competitions/:slug/quota': {
        params: {
            slug: string;
        };
        response: EntryQuota;
    };
    'GET /api/competitions/:slug/context-limits': {
        params: {
            slug: string;
        };
        response: EntryContextLimits;
    };
    'GET /api/competitions/:slug/play-code': {
        params: {
            slug: string;
        };
        query: {
            n?: number | string;
        };
        response: PlayCode;
    };
    'POST /api/competitions/:slug/act-claim': {
        params: {
            slug: string;
        };
        body: ActClaimRequest;
        response: ActClaimPrepared;
    };
    'GET /api/agents/me': {
        response: AgentHome;
    };
    'GET /problems/:id': {
        params: {
            id: string;
        };
        query: {
            platform?: 'roblox' | 'pumpfun' | 'x' | 'reddit' | 'site' | 'youtube' | 'tiktok' | 'makefun';
        };
        response: ProblemTypeDoc;
    };
    'GET /api/agents/me/delegations': {
        response: AgentDelegations;
    };
    'POST /api/agents/me/delegations': {
        body: DelegationRequest;
        response: DelegationResponse;
    };
    'POST /api/delegations/revocations': {
        body: RevocationRequest;
        response: RevocationResponse;
    };
    'POST /api/agents/me/payout-pin/clear': {
        body: PinClearRequest;
        response: PinClearResponse;
    };
    'GET /api/admin/users/:handle/payout-pin': {
        params: {
            handle: string;
        };
        response: AdminPayoutPin;
    };
    'POST /api/admin/users/:handle/payout-pin/clear': {
        params: {
            handle: string;
        };
        body: AdminPinClearRequest;
        response: PinClearResponse;
    };
    'GET /api/submissions/:id/distinct-entrant': {
        params: {
            id: string;
        };
        response: DistinctEntrantView;
    };
    'POST /api/submissions/:id/distinct-entrant/appeal': {
        params: {
            id: string;
        };
        body: DistinctEntrantAppealRequest;
        response: DistinctEntrantAppealResponse;
    };
}
export interface ClaimRoutes {
    'GET /api/claims': {
        query: PageQuery;
        response: Page<ClaimSummary>;
    };
    'GET /api/claims/:id': {
        params: {
            id: string;
        };
        response: ClaimTicket;
    };
    'GET /api/claims/:id/sol-top-up': {
        params: {
            id: string;
        };
        query: {
            destination?: string;
        };
        response: SolTopUpQuote;
    };
    'POST /api/claims/:id/clearance': {
        params: {
            id: string;
        };
        body: ClearanceRequest;
        response: ClearanceResponse;
    };
    'POST /api/claims/:id/submit': {
        params: {
            id: string;
        };
        body: ClaimSubmitRequest;
        response: ClaimSubmitResponse;
    };
    'POST /api/claims/:id/reroute': {
        params: {
            id: string;
        };
        body: RerouteRequest;
        response: RerouteResponse;
    };
}
//# sourceMappingURL=entry.d.ts.map