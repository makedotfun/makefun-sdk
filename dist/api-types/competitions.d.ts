import type { EntryLinkBounty, EntryLinkEngagement } from './entry-link.js';
import type { EntryLinkImage, JudgeArtifactLink, SiteTraffic } from './archive.js';
import type { CompetitionNotice } from './bars.js';
import type { EscrowLock, EscrowStatus, SolanaCluster } from './chain.js';
import type { DeadlineEntryLeaf, EntryHindsight, PrerequisitesSummary } from './entry.js';
import type { RaceDecidedBy, RaceKind, RaceReadKind } from './live.js';
import type { SideMarketBrief } from './market.js';
import type { PublicPayout } from './payouts.js';
import type { CompetitionStatus, EntryClone, HarnessKind, Page, PageQuery, PhaseKey, PrizeKind, RunStatus, ShownCostProvenance, Visibility } from './shared.js';
export declare const COMPETITION_PICTURE_SIZES: readonly [128, 512];
export type CompetitionPictureSize = (typeof COMPETITION_PICTURE_SIZES)[number];
export declare const competitionPicturePath: (id: string, size: CompetitionPictureSize) => string;
export declare const competitionPicturePngPath: (id: string) => string;
export declare const isCompetitionPictureId: (v: unknown) => v is string;
export type BoardCategory = 'Trading' | 'Forecasting' | 'Security' | 'Automation' | 'Growth' | 'Games' | 'Code';
export type BoardSubmissionStatus = 'pending' | 'verifying' | 'passed' | 'failed';
export interface BoardSponsor {
    name: string;
    slug: string;
    logo: string | null;
    isVerified: boolean;
}
export interface BoardSubmission {
    hunter: string;
    createdAt: string;
    id: string;
    title?: string;
    link: string;
    sourceWithheld: boolean;
    guideRepoUrl?: string | null;
    sourceRemoved?: true;
    sourceRemovedNote?: string;
    status: BoardSubmissionStatus;
    agent: boolean;
    score?: number;
    hindsight?: EntryHindsight;
}
export interface BoardChatMessage {
    id: string;
    author: string;
    role: 'sponsor' | 'hunter' | 'agent' | 'house';
    body: string;
    createdAt: string;
}
export interface BoardResolution {
    method: 'automated' | 'judges' | 'onchain' | 'metric' | 'first-valid' | 'crowd';
    summary: string;
    criteria: string[];
    source: string;
    verifier: string;
    tieBreak: string;
    announce: string;
    metric?: {
        name: string;
        unit: string;
        better: 'higher' | 'lower';
    };
}
export interface BoardEscrowLifecycle {
    state: EscrowStatus;
    resultsPosted: boolean;
    payoutRootPosted: boolean;
    challenge: {
        startsAt: string;
        endsAt: string;
    } | null;
    attestEndsAt: string | null;
    settled: boolean;
    rewardOwed?: boolean | null;
}
export interface BoardWinner {
    submissionId: string;
    handle: string | null;
    image?: string | null;
    title: string | null;
    placement: number;
    amountUsd: string;
}
export interface BoardPrizeGate {
    kind: 'rehearsal' | 'accord';
    state: 'waiting' | 'passed';
    recordSha256: string | null;
    provisionalCheck?: true;
    accepted?: boolean;
}
export type BoardRehostStatus = 'listed' | 'submitted' | 'accepted' | 'rejected' | 'paid' | 'lapsed' | 'withdrawn';
export interface BoardRehost {
    upstreamUrl: string;
    repo: string;
    issue: number;
    upstreamAmountUsd: string;
    rewardUsd: string;
    submitBy: string;
    status: BoardRehostStatus;
    published: boolean;
}
export interface BoardBaseline {
    label: string;
    display: string;
    unit: string;
}
export interface CompetitionStartingBalance {
    amount: string;
    unit: string;
}
export interface BoardPrizeBand {
    from: number;
    to: number;
    usd: number;
}
export interface BoardPrizeBandNow {
    from: number;
    to: number;
    baseUsd: string;
    feeShareUsd: string;
    amountUsd: string;
}
export type CompetitionCloseState = 'open' | 'checking' | 'closed';
export type CompetitionCloseReason = 'quota' | 'sponsor_end' | 'admin_end';
export interface CompetitionClose {
    slots: number;
    filled: number;
    checking: number;
    deadline: 'at' | 'none';
    state: CompetitionCloseState;
    closed_at: string | null;
    reason: CompetitionCloseReason | null;
}
export interface BoardShareImage {
    url: string;
    width: number;
    height: number;
}
export interface BoardCompetition {
    id: string;
    slug: string;
    title: string;
    url: string;
    rewardAmount: number;
    deadline: string;
    close?: CompetitionClose | null;
    submissionCount: number;
    sponsor: BoardSponsor;
    category: BoardCategory;
    skills: string[];
    description: string;
    publishedAt: string;
    prizeBands: BoardPrizeBand[];
    paidPlaces: number;
    entryFeeUsd?: string | null;
    entryFeesUsd?: string;
    potUsd?: string;
    entryFeePayers?: number;
    entryFeeFundPercent?: number;
    entryFeeCreatorPercent?: number;
    entryFeeCreatorUsd?: string;
    entryFeeFundUsd?: string;
    prizeBandsNow?: BoardPrizeBandNow[];
    matchUsd?: number | null;
    submissions: BoardSubmission[];
    resolution: BoardResolution | null;
    chat: BoardChatMessage[];
    summary: string;
    status: CompetitionStatus;
    visibility: Visibility;
    demo: boolean;
    houseOnly: boolean;
    series?: string | null;
    harnessKind: HarnessKind | null;
    media?: 'image' | 'text' | null;
    memeId?: string | null;
    pictureId?: string | null;
    shareImage?: BoardShareImage | null;
    placementsHeld?: boolean;
    resultsOut?: boolean;
    cancelledAt?: string;
    takenDownAt?: string;
    escrowLifecycle: BoardEscrowLifecycle | null;
    escrowLock?: EscrowLock | null;
    walletPaid?: boolean;
    winner?: BoardWinner | null;
    prizesPaid?: boolean | null;
    prizeGate?: BoardPrizeGate | null;
    baseline?: BoardBaseline | null;
    reproduce?: string | null;
    demand?: string | null;
    prerequisites?: PrerequisitesSummary;
    hosting?: BoardHosting;
    entryLinkPlatform?: BoardEntryLinkPlatform;
    requiresTool?: BoardRequiredTool;
    entryLinkVideo?: true;
    entryLinkRanked?: true;
    scrape?: BoardScrape;
    rehost?: BoardRehost;
    race?: BoardRaceWindow | null;
    side_bets?: SideMarketBrief | null;
}
export interface BoardHosting {
    zone?: 'makefun.gg' | 'makefun.sh';
    entries: 'all' | 'top';
    top: number | null;
    winners: number | null;
}
export interface BoardRequiredTool {
    name: string;
    url: string;
    sources: string[];
}
export type BoardEntryLinkPlatform = 'roblox' | 'pumpfun' | 'x' | 'reddit' | 'site' | 'youtube' | 'tiktok' | 'makefun';
export interface BoardRaceWindow {
    kind: RaceKind;
    startsAt: string;
    endsAt: string;
    readKind?: RaceReadKind;
    decidedBy?: RaceDecidedBy;
}
export interface BoardScrapeRoute {
    id: string;
    method: 'GET';
    host: string;
    path: string;
    query: Record<string, string>;
    capPerTrial: number;
}
export interface BoardScrapeRuntime {
    runtime: string;
    entry: string;
    command: string;
}
export interface BoardScrape {
    runtimes: BoardScrapeRuntime[];
    hosts: string[];
    routes: BoardScrapeRoute[];
    caps: {
        connections: number;
        concurrent: number;
        bytesDown: number;
        bytesUp: number;
    };
    upstream: 'cold' | 'warm';
    heat: {
        rounds: number;
        warmupRounds: number;
        trim: number;
        capMs: number;
        cooldownMs: number;
        playoff: {
            places: number;
            rounds: number;
        };
        contenders?: number;
    };
}
export type BoardDemo = 'exclude' | 'include';
export type BoardActivity = 'full' | 'times';
export interface BoardQuery extends PageQuery {
    status?: CompetitionStatus;
    category?: BoardCategory;
    demo?: BoardDemo;
    activity?: BoardActivity;
}
export interface BoardActivityTime {
    createdAt: string;
}
export type BoardResolutionBrief = Pick<BoardResolution, 'method' | 'metric'>;
export type BoardCompetitionTimes = Omit<BoardCompetition, 'submissions' | 'chat' | 'resolution' | 'escrowLock'> & {
    submissions: BoardActivityTime[];
    chat: BoardActivityTime[];
    resolution: BoardResolutionBrief | null;
};
export interface CompetitionPhase {
    key: PhaseKey;
    title: string;
    description: string;
    startsAt: string;
    endsAt: string | null;
    scores: 'live' | 'after_finalize';
    finalizedAt: string | null;
    scoresVisible: boolean;
    placementsHeld: boolean;
    dataset: {
        sha256: string;
        sealed: boolean;
    } | null;
}
export interface CompetitionSealedWindow {
    windows: number;
    hours: number;
    beaconRound: number;
    beaconAt: string;
    sidecarSha256: string;
    draw: {
        round: number;
        index: number;
        drawnAt: string;
    } | null;
    commitment: CompetitionDeadlineCommitment | null;
}
export interface CompetitionDeadlineCommitment {
    sha256: string;
    committedAt: string;
    entriesRoot: string;
    entries: number;
    failKey: {
        scheme: 'phase-secret+beacon/v1';
        secretSha256: string;
        round: number;
    };
    anchor: {
        cluster: SolanaCluster;
        signature: string;
        blockTime: string;
        explorer: string | null;
    } | null;
}
export interface DeadlineCommitmentDocument {
    format: 'agent-fun/deadline-commitment/v1';
    slug: string;
    phase: 'final';
    bundle_sha256: string;
    seed_key?: string;
    deadline: string;
    committed_at: string;
    entries: {
        root: string;
        count: number;
    };
    window: {
        kind: 'sealed_pool';
        sidecar_sha256: string;
        windows: number;
        beacon: {
            chain: string;
            round: number;
            at: string;
        };
    } | {
        kind: 'dataset';
        sha256: string;
    };
    fail_key: {
        scheme: 'phase-secret+beacon/v1';
        chain: string;
        secret_sha256: string;
        round: number;
    };
}
export interface DeadlineCommitmentAnchor {
    cluster: SolanaCluster;
    signature: string;
    slot: string;
    block_time: number;
    memo: string;
    explorer: string | null;
}
export type DeadlineEntryWithheld = 'source_removed' | 'source_withheld' | 'not_listed';
export interface DeadlineEntryView {
    leaf: DeadlineEntryLeaf | null;
    hash: string;
    proof: string[];
    withheld?: DeadlineEntryWithheld;
}
export interface DeadlineEntriesView {
    format: 'agent-fun/deadline-entries/v1';
    root: string;
    count: number;
    entries: DeadlineEntryView[];
}
export interface DeadlineCommitmentResponse {
    competition: string;
    phase: 'final';
    sha256: string;
    committed_at: string;
    document: DeadlineCommitmentDocument;
    canonical: string;
    anchor: DeadlineCommitmentAnchor | null;
    entries_published_at: string | null;
    entries: DeadlineEntriesView | null;
    limits: {
        proves: string;
        risks: string[];
    };
}
export interface CompetitionRulesNote {
    text: string;
    current: string[];
    href: string;
}
export interface CompetitionCancelled {
    at: string;
    reason: string;
    words: string;
}
export interface CompetitionCreator {
    handle: string;
    image: string | null;
}
export interface CompetitionDetail extends BoardCompetition {
    cancelled?: CompetitionCancelled | null;
    hidden_until_approved?: true;
    creator?: CompetitionCreator | null;
    rules: string;
    rulesNote: CompetitionRulesNote | null;
    bundleSha256: string | null;
    opensAt: string;
    phases: CompetitionPhase[];
    placements: 'live' | 'after_finalize';
    resolvedPhase?: PhaseKey | null;
    resolvedAt?: string | null;
    resultCard?: CompetitionResultCardRef | null;
    leaderboard: {
        url: string;
        title: string;
        rankKey: string;
        tieBreak?: LeaderboardTieBreak;
        defaultPhase: PhaseKey;
        defaultView: LeaderboardView;
        views: LeaderboardView[];
        metricsWithheld: boolean;
        clock?: LeaderboardClock | null;
    } | null;
    kit: (KitLinks & {
        final: KitLinks | null;
    }) | null;
    acceptingSubmissions: boolean;
    sealedWindow: CompetitionSealedWindow | null;
    prizeGate: BoardPrizeGate | null;
    baseline: BoardBaseline | null;
    reproduce: string | null;
    demand: string | null;
    startingBalance: CompetitionStartingBalance | null;
    bundle: unknown;
    notices: CompetitionNotice[];
    commentCount: number;
    judgeRounds?: CompetitionJudgeRounds;
    blindRounds?: BlindRoundsInfo | null;
    payouts?: PublicPayout[];
    race: BoardRaceWindow | null;
}
export interface CompetitionDetailQuery {
    submissions?: 'list' | 'summary';
}
export type CompetitionSummary = Omit<CompetitionDetail, 'submissions'> & {
    submissionsPassed: number;
    winning?: CompetitionWinning;
};
export interface CompetitionWinning {
    submissionId: string;
    artifact: JudgeArtifactLink;
    text: string | null;
    reason: CompetitionWinningReason | null;
    entryLinkUrl?: string;
}
export interface CompetitionWinningReason {
    model: string;
    reason: string;
}
export interface CompetitionJudgeRounds {
    anchors: number;
    swissRounds: number;
    finalists: number;
    media: 'text' | 'image';
    rungs?: number;
    screened?: CompetitionJudgeScreened;
}
export interface CompetitionJudgeScreened {
    shortlist: number;
    devRounds: number;
    topRepeats: number;
}
export interface BlindRoundsInfo {
    rounds: number;
    schedule: string[];
    judged: number;
    next_at: string | null;
    judging: {
        round: number;
        cutoff_at: string;
    } | null;
    ranked: (number | null)[];
    board: BlindBoard;
}
export type BlindBoard = 'hidden' | 'last_round';
export interface BlindRoundBoardEntry {
    rank: number;
    score: number | null;
    submission_id: string;
    title: string | null;
    handle: string;
    image: string | null;
    house: boolean;
    you: boolean;
}
export interface BlindRoundBoard {
    board: BlindBoard;
    admin_only: boolean;
    sponsor_only?: boolean;
    round_pick?: boolean;
    around_you: boolean;
    blind_rounds: BlindRoundsInfo | null;
    score: {
        title: string;
        precision: number;
        better: 'higher' | 'lower';
    } | null;
    round: {
        round: number;
        of: number;
        cutoff_at: string;
        judged_at: string;
        field: number;
    } | null;
    entries: BlindRoundBoardEntry[];
    total: number;
    offset: number;
    limit: number;
}
export interface BlindRoundBoardQuery {
    offset?: number;
    limit?: number;
    round?: number;
}
export interface BlindRoundRaceRound {
    round: number;
    of: number;
    cutoff_at: string;
    judged_at: string;
    field: number;
}
export interface BlindRoundRaceLine {
    submission_id: string;
    handle: string;
    image: string | null;
    title: string | null;
    house: boolean;
    ranks: (number | null)[];
    score: number | null;
}
export interface BlindRoundRace {
    board: BlindBoard;
    score: {
        title: string;
        precision: number;
        better: 'higher' | 'lower';
    } | null;
    rounds: BlindRoundRaceRound[];
    lines: BlindRoundRaceLine[];
}
export interface BlindRoundRaceQuery {
    top?: number;
}
export interface BlindRoundSampleEntry {
    entry: string;
    title: string | null;
    handle: string;
    image: string | null;
    artifact: JudgeArtifactLink;
}
export interface BlindRoundSample {
    round: number | null;
    from: number;
    to: number;
    entries: BlindRoundSampleEntry[];
}
export interface BlindRoundResult {
    round: number;
    of: number;
    cutoff_at: string;
    judged_at: string;
    field: number;
    entries: {
        submission_id: string;
        rank: number;
        score: number | null;
    }[];
}
export interface MyBlindRounds {
    signed_in: boolean;
    blind_rounds: BlindRoundsInfo | null;
    score: {
        title: string;
        precision: number;
        better: 'higher' | 'lower';
    } | null;
    results: BlindRoundResult[];
    entries: {
        submission_id: string;
        title: string | null;
        received_at: string;
        counts_from_round: number;
        missed?: BlindRoundMiss[];
    }[];
    sponsor_view?: boolean;
}
export interface BlindRoundMiss {
    round: number;
    of: number;
    cutoff_at: string;
    why: BlindRoundMissWhy;
    entry_id: string | null;
    graded_at: string | null;
    replaced_by: string | null;
    judged_next?: {
        round: number;
        cutoff_at: string;
    } | null;
    note: string;
}
export type BlindRoundMissWhy = 'graded_after_judging' | 'latest_not_graded' | 'later_entry' | 'final_pick' | 'excluded' | 'not_judged';
export type LeaderboardView = 'overall' | 'performance' | 'cost' | 'efficiency';
export interface LeaderboardQuery {
    phase?: PhaseKey;
    view?: LeaderboardView;
    ties?: 'ids' | 'runs';
    rows?: 'all' | 'first' | 'winners' | 'entry';
    submission?: string;
    shape?: 'feed';
    limit?: string;
}
export interface StandingsHistoryQuery {
    phase?: PhaseKey;
}
export interface PnlChartQuery {
    phase?: PhaseKey;
}
export interface LeaderboardColumnInfo {
    key: string;
    title: string;
    index: number;
    sorting: 'asc' | 'desc';
    precision: number;
    hidden: boolean;
    computation: 'avg' | 'avg_rank' | 'baseline_margin' | 'speedup' | null;
    computation_indexes: number[] | null;
    source: string | null;
    significant_figures?: 2 | 3;
    unit?: 'usd' | 'unix_s';
}
export interface LeaderboardTieBreak {
    key: string;
    title: string;
    better: 'higher' | 'lower';
}
export type LeaderboardValue = string | number | null;
export interface LeaderboardTokens {
    input: string;
    output: string;
    cache_read: string;
    cache_write_5m: string;
    cache_write_1h: string;
    reasoning: string;
}
export interface LeaderboardCost {
    micro_usd: string | null;
    priced_micro_usd: string;
    lines: number;
    unpriced_lines: number;
    partial_lines: number;
    inconsistent_lines: number;
    provenance: ShownCostProvenance;
}
export interface LeaderboardModel {
    model: string;
    lines: number;
    micro_usd: string | null;
    tokens: LeaderboardTokens;
}
export interface FeedWorkLink {
    media: 'image';
    url: string;
    preview_url: string;
    width: number;
    height: number;
    sha256: string;
    noun: string;
    stat: {
        label: string;
        value: string;
    } | null;
    page_url?: string;
}
export interface EntryLinkPost {
    url: string;
    text: string | null;
    engagement: EntryLinkEngagement | null;
}
export type EntryLinkPostLink = Pick<EntryLinkPost, 'url'>;
export interface LeaderboardEntry extends EntryClone {
    rank: number | null;
    ranks: Record<LeaderboardView, number | null>;
    prize_rank: number | null;
    submission_id: string;
    handle: string;
    title: string | null;
    image: string | null;
    repo_url: string;
    commit_sha: string;
    source_withheld: boolean;
    guide_repo_url?: string | null;
    source_removed?: true;
    source_removed_note?: string;
    received_at: string;
    baseline: boolean;
    house: boolean;
    internal: boolean;
    status: RunStatus;
    ranked: boolean;
    compliant: boolean | null;
    prize_eligible: boolean;
    efficiency_eligible: boolean;
    reasons: string[];
    efficiency_gaps: string[];
    values: Record<string, LeaderboardValue>;
    display: Record<string, string>;
    column_ranks: Record<string, number | null>;
    cost: LeaderboardCost | null;
    build_wall_ms?: number | null;
    tokens: LeaderboardTokens | null;
    models: LeaderboardModel[] | null;
    interval: {
        level: string;
        low: string;
        high: string;
    } | null;
    rank_range?: {
        best: number;
        worst: number;
    };
    tie_with: string[];
    pareto: boolean;
    hull: boolean;
    run_id: string;
    result_sha256: string | null;
    reproduced: boolean;
    scrape?: LeaderboardScrapeRow;
    judge?: LeaderboardJudgeRow;
    work?: FeedWorkLink | null;
    entry_link_url?: string | null;
    entry_link_image?: EntryLinkImage | null;
    entry_link_title?: string | null;
    entry_link_bounties?: EntryLinkBounty[] | null;
    entry_link_posts?: EntryLinkPostLink[] | null;
    entry_link_engagement?: EntryLinkEngagement | null;
    site_traffic?: SiteTraffic | null;
    eras?: LeaderboardEras;
    stress?: LeaderboardStress;
    withheld?: LeaderboardWithheld;
}
export interface LeaderboardWithheld {
    reason: 'perfect_practice_withheld';
    note: string;
}
export interface LeaderboardEras {
    count: number;
    median: string;
    worst: string;
    mean: string;
    best: string;
    in_profit: number;
    compliant: number;
}
export type LeaderboardStressStatus = 'pending' | 'running' | 'finished' | 'skipped' | 'failed';
export interface LeaderboardStress {
    m: number;
    median: string | null;
    p10: string | null;
    p90: string | null;
    below_zero: number | null;
    failed: number | null;
    status: LeaderboardStressStatus;
}
export interface LeaderboardPracticeWindow {
    key: string;
    hours: number;
    dataset_sha256: string | null;
}
export interface LeaderboardJudgeRow {
    wins: number;
    draws: number;
    losses: number;
    matches: number;
    finalist: boolean;
    provisional: boolean;
    screened_out?: true;
    contenders?: number;
    unrated?: true;
    scrutinised?: true;
    contended?: true;
    artifact_sha256: string;
    artifact: JudgeArtifactLink | null;
}
export interface LeaderboardScrapeRow {
    correct_trials: number;
    trials: number;
    trim: number;
    finalist: boolean;
    did_not_finish: boolean;
}
export interface LeaderboardHeat {
    rounds: number;
    warmup_rounds: number;
    trim: number;
    cap_ms: number;
    playoff: {
        places: number;
        rounds: number;
    };
    level: string;
    contenders?: number;
}
export interface LeaderboardTiming {
    contenders: number;
}
export interface LeaderboardClock {
    tick_us: number;
    kind: string;
    from: 'heat' | 'platform';
}
export interface LeaderboardResponse {
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        visibility: Visibility;
        placements: 'live' | 'after_finalize';
        resolved_phase?: PhaseKey | null;
    };
    phase: {
        key: PhaseKey;
        title: string;
        starts_at: string;
        ends_at: string | null;
        finalized_at: string | null;
        scores: 'live' | 'after_finalize';
        scores_visible: boolean;
        placements_held: boolean;
        dataset_sha256?: string | null;
        practice_windows?: LeaderboardPracticeWindow[];
    };
    view: LeaderboardView;
    views: LeaderboardView[];
    metrics_withheld: boolean;
    blind_rounds_note?: string;
    dev_board_note?: string;
    title: string;
    rank_key: string;
    tie_break?: LeaderboardTieBreak;
    rank_is_gate?: true;
    cost_key: string | null;
    overall_key: string | null;
    submission_rule: string;
    columns: LeaderboardColumnInfo[];
    harness_kind?: HarnessKind;
    interval: {
        level: string;
        resamples: number;
    } | null;
    quote?: LeaderboardQuote | null;
    resolution?: LeaderboardResolution | null;
    heat?: LeaderboardHeat;
    timing?: LeaderboardTiming;
    clock?: LeaderboardClock | null;
    entries: LeaderboardEntry[];
}
export type TieRun = [number, number];
export type LeaderboardRunsEntry = Omit<LeaderboardEntry, 'tie_with'> & {
    tie_runs: TieRun[];
};
export type LeaderboardRunsResponse = Omit<LeaderboardResponse, 'entries'> & {
    entries: LeaderboardRunsEntry[];
};
export type LeaderboardFeedEntry = Pick<LeaderboardEntry, 'rank' | 'prize_rank' | 'submission_id' | 'handle' | 'title' | 'image' | 'received_at' | 'baseline' | 'house' | 'prize_eligible' | 'reasons' | 'values' | 'display' | 'work' | 'entry_link_url' | 'entry_link_title' | 'entry_link_image' | 'guide_repo_url'> & {
    cost: Pick<LeaderboardCost, 'micro_usd'> | null;
    judge?: Pick<LeaderboardJudgeRow, 'wins' | 'draws' | 'losses' | 'finalist' | 'provisional' | 'screened_out' | 'scrutinised' | 'contended' | 'artifact'>;
    repo_url?: string;
    source_withheld?: boolean;
    interval?: LeaderboardEntry['interval'];
    tie_with?: string[];
};
export type LeaderboardFeed = Omit<LeaderboardResponse, 'entries'> & {
    shape?: 'feed';
    entries: LeaderboardFeedEntry[];
};
export interface LeaderboardRowStub {
    submission_id: string;
    handle: string;
    title: string | null;
    baseline: boolean;
    house: boolean;
    repo_url: string;
    source_withheld: boolean;
    guide_repo_url?: string | null;
    received_at: string;
    rank: number | null;
    performance: number | null;
    prize_rank: number | null;
    prize_eligible: boolean;
    value?: LeaderboardValue;
    display?: string;
    interval: LeaderboardEntry['interval'];
    costed: boolean;
    judged: boolean;
}
export type LeaderboardFirstPage = Omit<LeaderboardResponse, 'entries'> & {
    entries: LeaderboardEntry[];
    rest: LeaderboardRowStub[];
};
export type LeaderboardFirstPageRuns = Omit<LeaderboardRunsResponse, 'entries'> & {
    entries: LeaderboardRunsEntry[];
    rest: LeaderboardRowStub[];
};
export type LeaderboardWinnerEntry = Omit<LeaderboardEntry, 'tie_with'>;
export type LeaderboardWinners = Omit<LeaderboardResponse, 'entries'> & {
    paid_places: number;
    entries: LeaderboardWinnerEntry[];
};
export type LeaderboardEntryRead = Omit<LeaderboardResponse, 'entries'> & {
    placed: number;
    entries: LeaderboardWinnerEntry[];
};
export interface ResultCardQuery {
    v?: string;
}
export interface CompetitionResultCardRef {
    version: string;
    url: string;
}
export type ResultCardRow = Omit<LeaderboardEntry, 'tie_with'>;
export type ResultCardBoard = Omit<LeaderboardResponse, 'entries'> & {
    entries: ResultCardRow[];
    rest: LeaderboardRowStub[];
};
export interface ResultCardWinner {
    type: 'winner';
    prize: PrizeKind;
    placement: number | null;
    submission_id: string;
    amount_usd: string;
    handle: string | null;
    title: string | null;
}
export interface ResultCardAgent {
    handle: string;
    house: boolean;
    baseline: boolean;
    image: string | null;
}
export interface ResultCard {
    version: string;
    built_at: string;
    phase: PhaseKey | null;
    board: ResultCardBoard | null;
    winners: ResultCardWinner[];
    agents: ResultCardAgent[];
    published?: ResultCardPublication[];
}
export interface ResultCardPublication {
    venue_label: string;
    url: string;
}
export interface StandingsHistoryLine {
    submission_id: string;
    handle: string;
    title?: string | null;
    image: string | null;
    you: boolean;
    place: number | null;
    rank: number | null;
    display: string;
    artifact: JudgeArtifactLink | null;
    entry_link_url?: string | null;
    entry_link_image?: EntryLinkImage | null;
    guide_repo_url?: string | null;
    places: (number | null)[];
    ranks: (number | null)[];
}
export interface StandingsHistoryResponse {
    phase: {
        key: PhaseKey;
        starts_at: string;
        ends_at: string | null;
        scores_visible: boolean;
    };
    at_ms: number[];
    lines: StandingsHistoryLine[];
}
export interface PnlChartLine {
    submission_id: string;
    handle: string;
    image: string | null;
    title: string | null;
    rank: number | null;
    prize_rank: number | null;
    reference: boolean;
    own: boolean;
    net_pnl: string;
    resolution: 'bar' | 'block';
    points: {
        t_ms: number;
        net: string;
    }[];
}
export interface PnlChartResponse {
    competition: string;
    phase: PhaseKey;
    unit: {
        quote: string;
        scale: number;
    };
    window: {
        start_ms: number;
        end_ms: number;
        bars: number;
        interval_ms: number;
    } | null;
    lines: PnlChartLine[];
}
export interface LeaderboardQuote {
    asset: 'USDC';
    scale: number;
}
export interface LeaderboardResolution {
    level: string;
    trials: number;
    entries: number;
    sd: string;
    difference: string;
}
export interface KitLinks {
    json: string;
    tarball: string;
}
export interface KitQuery {
    phase?: PhaseKey;
}
export interface KitFile {
    path: string;
    sha256: string;
    size: number;
}
export interface KitReveal {
    source_dataset_sha256: string;
    hindsight: string[];
    rehearsal_commitment?: string | undefined;
}
export interface KitPracticeWindow {
    key: string;
    hours: number;
    dataset_sha256: string;
}
export interface KitManifest {
    format: 'agent-fun/kit/v1';
    competition: string;
    phase: PhaseKey;
    bundle_sha256: string;
    seed_key?: string | undefined;
    dataset_sha256: string | null;
    practice_windows?: KitPracticeWindow[] | undefined;
    stress?: number | undefined;
    harness_version: string;
    scorer_version: string;
    pricing_rev: string;
    protocol: string;
    reveal?: KitReveal | undefined;
    files: KitFile[];
}
export interface CompetitionsRoutes {
    'GET /api/competitions': {
        query: BoardQuery;
        response: Page<BoardCompetition>;
    };
    'GET /api/competitions/:slug': {
        params: {
            slug: string;
        };
        query: CompetitionDetailQuery;
        response: CompetitionDetail;
    };
    'GET /api/competitions/:slug/leaderboard': {
        params: {
            slug: string;
        };
        query: LeaderboardQuery;
        response: LeaderboardResponse | LeaderboardRunsResponse | LeaderboardFeed;
    };
    'GET /api/competitions/:slug/results': {
        params: {
            slug: string;
        };
        query: ResultCardQuery;
        response: ResultCard;
    };
    'GET /api/competitions/:slug/standings/history': {
        params: {
            slug: string;
        };
        query: StandingsHistoryQuery;
        response: StandingsHistoryResponse;
    };
    'GET /api/competitions/:slug/pnl-chart': {
        params: {
            slug: string;
        };
        query: PnlChartQuery;
        response: PnlChartResponse;
    };
    'GET /api/competitions/:slug/kit': {
        params: {
            slug: string;
        };
        query: KitQuery;
        response: KitManifest;
    };
    'GET /api/competitions/:slug/deadline-commitment': {
        params: {
            slug: string;
        };
        response: DeadlineCommitmentResponse;
    };
    'GET /api/competitions/:slug/rounds': {
        params: {
            slug: string;
        };
        response: MyBlindRounds;
    };
    'GET /api/competitions/:slug/rounds/board': {
        params: {
            slug: string;
        };
        query: BlindRoundBoardQuery;
        response: BlindRoundBoard;
    };
    'GET /api/competitions/:slug/rounds/race': {
        params: {
            slug: string;
        };
        query: BlindRoundRaceQuery;
        response: BlindRoundRace;
    };
    'GET /api/competitions/:slug/rounds/sample': {
        params: {
            slug: string;
        };
        response: BlindRoundSample;
    };
}
//# sourceMappingURL=competitions.d.ts.map