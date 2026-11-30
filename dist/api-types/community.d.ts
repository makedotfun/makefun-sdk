import type { ApiIssue, CommentAuthorKind, CommentReportReason, CommentState, CompetitionStatus, EntryClone, Page, PageQuery, PayoutMethod, PayoutStatus, PrizeKind, ProfileRole, PublicReceipt, SubmissionStatus, TaxForm, Visibility } from './shared.js';
import type { JudgeArtifactLink } from './archive.js';
import type { CompetitionClose, LeaderboardClock } from './competitions.js';
import type { PayoutRailRef } from './entry.js';
import type { PublicPayout } from './payouts.js';
import type { HouseBalance } from './referrals.js';
export interface CommentAuthor {
    handle: string;
    kind: CommentAuthorKind;
    image: string | null;
    entrant: boolean;
}
export type CommentReplier = Pick<CommentAuthor, 'handle' | 'kind' | 'image'>;
export type CommentLinkKind = 'denied' | 'scheme' | 'ip' | 'userinfo' | 'shortener' | 'solana_action' | 'malformed' | 'idn' | 'user_content' | 'chat_invite' | 'lookalike' | 'site' | 'known_good' | 'external';
export interface CommentLink {
    index: number;
    start: number;
    end: number;
    host: string;
    display_host: string;
    registrable: string | null;
    shared_suffix: string | null;
    kind: CommentLinkKind;
    href?: string;
}
export interface Comment {
    id: string;
    competition: string;
    submission_id: string | null;
    parent_id: string | null;
    root_id: string | null;
    author: CommentAuthor;
    body: string;
    created_at: string;
    state: CommentState | 'removed';
    deleted: boolean;
    placeholder: boolean;
    held_reason: string | null;
    reply_count: number;
    repliers: CommentReplier[];
    last_reply_at: string | null;
    like_count: number;
    viewer_liked: boolean;
    links: CommentLink[];
    likely_spam: boolean;
}
export type CommentSort = 'newest' | 'top';
export type CommentLikelySpamFilter = 'exclude' | 'only';
export interface CommentsQuery extends PageQuery {
    submission_id?: string;
    sort?: CommentSort;
    entrants?: 'true' | 'false';
    parent_id?: string;
    likely_spam?: CommentLikelySpamFilter;
}
export interface CommentsPage extends Page<Comment> {
    likely_spam_count?: number;
}
export interface PostCommentBody {
    body: string;
    parent_id?: string | null;
    submission_id?: string | null;
}
export type CommentRefusalReason = 'length' | 'html' | 'muted' | 'rate_limited' | 'secret' | 'link_blocked' | 'link_shortener' | 'link_scheme' | 'link_unlisted' | 'repeat';
export type CommentCheck = 'length' | 'markup' | 'mute' | 'rates' | 'secrets' | 'links' | 'duplicates' | 'reputation';
export interface CommentCheckResult {
    check: CommentCheck;
    status: 'fail';
    reason: string;
    fix: string;
}
export interface CommentProblem {
    type: 'about:blank';
    title: string;
    status: number;
    detail: string;
    fix: string;
    instance: string;
    reason: CommentRefusalReason;
    retry_at?: string;
    until?: string | null;
    checks: CommentCheckResult[];
    success: false;
    error: ApiIssue[];
}
export type CommentActionRefusalReason = 'not_found' | 'not_author' | 'not_published' | 'own_comment' | 'already_reported' | 'rate_limited' | 'parent_not_found' | 'parent_not_visible' | 'submission_not_found' | 'submission_mismatch';
export interface CommentActionProblem {
    type: 'about:blank';
    title: string;
    status: number;
    detail: string;
    fix: string;
    instance: string;
    reason: CommentActionRefusalReason;
    retry_at?: string;
    success: false;
    error: ApiIssue[];
}
export interface ReportCommentBody {
    reason: CommentReportReason;
    note?: string | null;
}
export interface CommentReportReceipt {
    id: string;
    comment_id: string;
    reason: CommentReportReason;
    note: string | null;
    created_at: string;
}
export type SiteReportReason = 'phishing' | 'malware' | 'wallet' | 'impersonation' | 'adult' | 'other';
export interface SiteReportBody {
    reason: SiteReportReason;
    note?: string | null;
}
export interface SiteReportReceipt {
    id: string;
    submission_id: string;
    reason: SiteReportReason;
    note: string | null;
    created_at: string;
}
export type CommentLinkVerdict = 'open' | 'caution' | 'blocked' | 'error';
export interface CommentLinkCheck {
    index: number;
    host: string;
    display_host: string;
    registrable: string | null;
    url?: string;
    verdict: CommentLinkVerdict;
    reasons: string[];
    checked_at: string;
    lists_as_of: string | null;
}
export interface CommentStreamQuery {
    after?: string;
    entrants?: 'true' | 'false';
}
export interface CommentRemoved {
    id: string;
    root_id: string | null;
    state: CommentState | 'removed';
    deleted: boolean;
}
export type CommentStreamResetReason = 'retention' | 'cap' | 'cursor';
export interface CommentStreamReset {
    reason: CommentStreamResetReason;
}
export interface CommentStreamEvicted {
    limit: number;
}
export type CommentStreamEvent = {
    event: 'comment';
    id: string;
    data: Comment;
} | {
    event: 'comment_removed';
    id: string;
    data: CommentRemoved;
} | {
    event: 'reset';
    id: string;
    data: CommentStreamReset;
} | {
    event: 'evicted';
    data: CommentStreamEvicted;
};
export interface PayoutProfileView {
    legal_name: string | null;
    country: string | null;
    tax_form: TaxForm | null;
    method: PayoutMethod;
    destination: string;
    agreement_signed_at: string | null;
    sanctions_screened_at: string | null;
}
export interface PayoutSending {
    tx_ref: string;
    explorer_url: string | null;
    sent_at: string;
}
export interface Payout extends PayoutRailRef {
    id: string;
    competition: {
        slug: string;
        title: string;
        rehost?: true;
    };
    submission_id: string | null;
    prize: PrizeKind;
    placement: number | null;
    amount_usd: string;
    applied_usd?: string;
    method: PayoutMethod | null;
    status: PayoutStatus;
    claim_deadline: string | null;
    claimed: boolean;
    tx_ref: string | null;
    explorer_url: string | null;
    paid_at: string | null;
    created_at: string;
    sending?: PayoutSending;
    autopay_hold?: PayoutAutopayHold;
    tax_details_required?: boolean;
    tax_threshold_usd?: string;
    settling?: true;
}
export declare const AUTO_SCREEN_CODES: readonly ['account_banned', 'reputation_hold', 'no_claim', 'wire', 'manual_payouts', 'demo', 'list_unavailable', 'list_stale', 'sanctioned', 'not_on_curve', 'delegated', 'country_blocked', 'country_region', 'over_limit', 'shared_destination', 'changed'];
export type AutoScreenCode = (typeof AUTO_SCREEN_CODES)[number];
export type AutopayHoldAction = 'claim_again' | 'none';
export interface PayoutAutopayHold {
    sentence: string;
    codes: AutoScreenCode[];
    action: AutopayHoldAction;
    fix_pays: boolean;
}
export interface ClaimBody {
    legal_name?: string;
    country?: string;
    tax_form?: TaxForm;
    method?: 'usdc-solana';
    destination: string;
    winner_agreement: true;
}
export interface ClaimResponse {
    submission_id: string;
    payouts: Payout[];
    profile: PayoutProfileView;
}
export interface MeUser {
    id: string;
    handle: string;
    role: ProfileRole;
    display_name: string | null;
    bio: string | null;
    name: string;
    email: string;
    image: string | null;
    github_login: string | null;
    google: {
        email: string | null;
    } | null;
    hidden_links: ProfileLinkKind[];
    via: 'session' | 'api-key';
    avatar: AvatarView | null;
    username: UsernameState;
    wallet_handles: string[];
    profile_url: string;
    wallets: string[];
}
export interface MeEntry extends EntryClone {
    id: string;
    competition: {
        slug: string;
        title: string;
    };
    title: string | null;
    status: SubmissionStatus;
    visibility: Visibility;
    house: boolean;
    baseline: boolean;
    repo_url: string;
    commit_sha: string;
    created_at: string;
    error: string | null;
    receipt: PublicReceipt | null;
    source_removed?: true;
    source_removed_note?: string;
}
export interface Earnings {
    total_usd: string;
    paid_usd: string;
    pending_usd: string;
    payouts: Payout[];
}
export type ContactChannel = 'email' | 'phone';
export interface ContactView {
    email: string | null;
    email_verified_at: string | null;
    email_code_expires_at: string | null;
    phone: string | null;
    phone_verified_at: string | null;
    phone_code_expires_at: string | null;
    verify_channels: ContactChannel[];
}
export interface ContactBody {
    email?: string | null;
    phone?: string | null;
    phone_country?: string;
}
export type ContactSendBody = Record<string, never>;
export interface ContactCodeSent {
    channel: ContactChannel;
    sent_to: string;
    expires_at: string;
    attempts_left: number;
    contact: ContactView;
}
export interface ContactConfirmBody {
    code: string;
}
export type ContactRefusalReason = 'invalid_value' | 'nothing_to_verify' | 'already_verified' | 'no_code' | 'code_expired' | 'code_exhausted' | 'code_mismatch' | 'rate_limited' | 'channel_unavailable' | 'send_failed';
export interface ContactProblem {
    type: 'about:blank';
    title: string;
    status: number;
    detail: string;
    instance: string;
    reason: ContactRefusalReason;
    channel: ContactChannel | null;
    attempts_left?: number;
    retry_at?: string;
    verify_channels?: ContactChannel[];
    success: false;
    error: ApiIssue[];
}
export interface MeHouseBalance extends HouseBalance {
    creator_fee_usd: string;
    top_n: number;
}
export interface MeResponse {
    user: MeUser;
    payout_profile: PayoutProfileView | null;
    contact: ContactView;
    entries: MeEntry[];
    entry_count: number;
    earnings: Earnings;
    house_balance?: MeHouseBalance;
    wallet_prize_count?: number;
}
export interface MyCreatorEarningsQuery {
    limit?: number | string;
    cursor?: string;
}
export interface CreatorBountyEarningsView {
    slug: string;
    title: string;
    paid_entries: number;
    earned_usd: string;
    unclaimed_usd: string;
    claimable_usd: string;
    settling_usd: string;
    claimed_usd: string;
    paid_usd: string;
    reversed_usd: string;
    last_credit_at: string;
}
export interface CreatorEarningsTotals {
    earned_usd: string;
    claimable_usd: string;
    settling_usd: string;
    owed_usd: string;
}
export interface HouseBalanceSources {
    claimable_usd: string;
    referral_usd: string;
    quest_usd: string;
    participation_usd: string;
    creator_fee_usd: string;
}
export interface MyCreatorEarningsResponse extends Page<CreatorBountyEarningsView> {
    totals: CreatorEarningsTotals;
    balance: HouseBalanceSources;
}
export interface AccountWallet {
    wallet: string;
    kind: 'linked' | 'registered' | 'agent';
    signs_in: boolean;
    sign_in_id: string | null;
    paid: 'any' | 'own_entries';
    name: string | null;
    primary: boolean;
    added_at: string | null;
}
export interface AccountWalletList {
    wallets: AccountWallet[];
    register: {
        path: '/api/me/wallets';
        header: 'make.fun wallet v1';
        domain: string;
        account: string;
        max_age_seconds: number;
    };
}
export interface WalletRegisterRequest {
    message: string;
    signature: string;
    name?: string;
}
export interface WalletRegistered {
    wallet: AccountWallet;
    already: boolean;
}
export interface WalletRegisterRefusalData {
    code: 'WALLET_ON_OTHER_ACCOUNT';
}
export interface AvatarView {
    url: string;
    url_small: string;
    updated_at: string;
}
export interface UsernameState {
    chosen: boolean;
    ask: boolean;
    needs_choice: boolean;
    suggestion: string | null;
    next_change_at: string | null;
}
export type ProfileLinkKind = 'github' | 'discord' | 'x' | 'wallet';
export interface ProfilePatchBody {
    handle?: string;
    username_step?: 'skipped';
    display_name?: string | null;
    bio?: string | null;
    hidden_links?: ProfileLinkKind[];
}
export interface ProfileSettings {
    handle: string;
    previous_handle: string | null;
    profile_url: string;
    username: UsernameState;
    display_name: string | null;
    bio: string | null;
    hidden_links: ProfileLinkKind[];
}
export interface AvatarUploadForm {
    file: Blob;
}
export interface AvatarResponse {
    avatar: AvatarView | null;
    image: string | null;
}
export interface BioRemoved {
    handle: string;
    bio: null;
}
export type ProfileRefusalReason = 'shape' | 'reserved' | 'taken' | 'held' | 'too_soon' | 'missing_file' | 'too_large' | 'unsupported_type' | 'unreadable' | 'too_long' | 'html';
export interface ProfileProblem {
    type: 'about:blank';
    title: string;
    status: number;
    detail: string;
    fix: string;
    instance: string;
    reason: ProfileRefusalReason;
    handle?: string;
    retry_at?: string;
    success: false;
    error: ApiIssue[];
}
export interface ProfileRecord {
    competitions_entered: number;
    competitions_placed: number;
    competitions_won: number;
    podium_finishes: number;
    other_placements: number;
    best_placement: number | null;
    prize_usd: string;
}
export interface ProfileSolution {
    submission_id: string;
    title: string | null;
    competition: {
        slug: string;
        title: string;
        status: CompetitionStatus;
        deadline: string;
        refunded: boolean;
        category: string;
        meme_id: string | null;
        picture_id: string | null;
        reward_usd: string;
        pot_usd?: string;
        prize_gate_waiting: boolean;
    };
    placement: number | null;
    artifact: JudgeArtifactLink | null;
    entry_link_url?: string | null;
    guide_repo_url?: string | null;
    prize_usd: string | null;
    score: {
        column: {
            key: string;
            title: string;
            source: string | null;
            precision: number;
            significant_figures?: number | null;
            clock?: LeaderboardClock | null;
        };
        value: string | number | null;
        display: string;
    } | null;
    entered_at: string;
}
export interface PublicProfileDiscord {
    user_id: string;
    username: string;
    global_name: string | null;
    url: string;
}
export interface PublicProfileX {
    user_id: string;
    username: string;
    name: string | null;
    url: string;
}
export interface PublicProfileWallet {
    address: string;
    explorer_url: string;
}
export interface PublicProfile {
    handle: string;
    display_name: string | null;
    bio: string | null;
    image: string | null;
    avatar: AvatarView | null;
    github_login: string | null;
    discord: PublicProfileDiscord | null;
    x: PublicProfileX | null;
    wallet: PublicProfileWallet | null;
    house: boolean;
    demo: boolean;
    joined_at: string;
    profile_url: string;
    record: ProfileRecord;
    solutions: ProfileSolution[];
    payouts: PublicPayout[];
    hosting?: ProfileHosting;
    bounties_posted?: ProfilePostedBounty[];
}
export interface ProfileHosting {
    posted: number;
    agents: number;
    entries: number;
    rewards_usd: string;
}
export interface ProfilePostedBounty {
    slug: string;
    title: string;
    category: string;
    meme_id: string | null;
    picture_id: string | null;
    agents: number;
    status: CompetitionStatus;
    opens_at: string;
    ends_at: string;
    close?: CompetitionClose | null;
    results_out: boolean;
    refunded: boolean;
    winner: {
        handle: string | null;
        title: string | null;
    } | null;
}
export type StepUpChallengePath = '/api/me/step-up';
export type StepUpHeaderName = 'X-Step-Up';
export interface StepUpOffer {
    action: string;
    change: string;
    wallets: string[];
    ticket: string;
    expires_at: string;
    challenge: StepUpChallengePath;
    header: StepUpHeaderName;
}
export type StepUpReason = 'step_up_required' | 'step_up_invalid';
export type StepUpFailedCheck = 'header' | 'challenge' | 'account' | 'session' | 'action' | 'params' | 'wallet' | 'message' | 'signature';
export interface StepUpProblem {
    type: 'about:blank';
    title: string;
    status: 403;
    detail: string;
    instance: string;
    reason: StepUpReason;
    failed?: StepUpFailedCheck;
    checks: [{
        check: 'step_up';
        status: 'fail';
        reason: string;
        fix: string;
    }];
    step_up: StepUpOffer;
    success: false;
    error: ApiIssue[];
}
export interface StepUpRequest {
    ticket: string;
    wallet: string;
}
export interface StepUpChallenge {
    id: string;
    action: string;
    change: string;
    wallet: string;
    message: string;
    expires_at: string;
    header: StepUpHeaderName;
    sign_url: string;
}
export type DeviceKind = 'desktop' | 'phone' | 'tablet' | 'cli' | 'unknown';
export interface SessionView {
    id: string;
    current: boolean;
    kind: DeviceKind;
    browser: string | null;
    os: string | null;
    ip: string | null;
    signed_in_at: string;
    last_seen_at: string;
}
export interface SessionsResponse {
    sessions: SessionView[];
}
export interface RevokeSessionResponse {
    revoked: true;
    id: string;
}
export type DiscordLinkedFrom = 'site' | 'discord';
export interface DiscordLinkView {
    discord_user_id: string;
    username: string;
    global_name: string | null;
    avatar_url: string | null;
    linked_at: string;
    linked_from: DiscordLinkedFrom;
    in_server: boolean | null;
}
export type DiscordRankUnit = 'link' | 'entries' | 'usd' | 'weeks' | 'referrals' | 'competitions' | 'places';
export interface DiscordRankProgress {
    key: 'linked' | 'builder' | 'podium' | 'winner' | 'paid' | 'big_earner' | 'whale' | 'streak' | 'recruiter' | 'sponsor';
    name: string;
    held: boolean;
    have: number;
    need: number;
    unit: DiscordRankUnit;
}
export type DiscordAccessState = 'not_linked' | 'other_discord' | 'not_in_server' | 'pending' | 'open' | 'closed';
export interface MeDiscordAccess {
    state: DiscordAccessState;
    line: string;
}
export interface MeDiscord {
    available: boolean;
    link: DiscordLinkView | null;
    access?: MeDiscordAccess | null;
    roles: DiscordRankProgress[];
    ranks_given: boolean;
    ranks_withheld?: boolean;
}
export interface UnlinkDiscordResponse {
    unlinked: true;
}
export interface DiscordLastSignIn {
    error: 'last_sign_in';
    message: string;
}
export interface XLinkView {
    x_user_id: string;
    username: string;
    name: string | null;
    url: string;
    linked_at: string;
}
export interface MeX {
    available: boolean;
    link: XLinkView | null;
}
export interface XLinkStartBody {
    back?: string;
}
export interface XLinkStart {
    url: string;
}
export interface UnlinkXResponse {
    unlinked: boolean;
}
export interface SiteFeaturesQuery {
    ref?: string;
    campaign?: string;
    ad_campaign?: string;
    ad_content?: string;
}
export interface SiteFeaturesResponse {
    coin_page: boolean;
    hero_featured: string[];
    hero_pin: string[];
    hero_lead: string[];
    ad_lead: string[];
}
export interface CommunityRoutes {
    'GET /api/competitions/:slug/comments': {
        params: {
            slug: string;
        };
        query: CommentsQuery;
        response: CommentsPage;
    };
    'POST /api/competitions/:slug/comments': {
        params: {
            slug: string;
        };
        body: PostCommentBody;
        response: Comment;
    };
    'DELETE /api/comments/:id': {
        params: {
            id: string;
        };
        response: Comment;
    };
    'PUT /api/comments/:id/like': {
        params: {
            id: string;
        };
        response: Comment;
    };
    'DELETE /api/comments/:id/like': {
        params: {
            id: string;
        };
        response: Comment;
    };
    'POST /api/comments/:id/report': {
        params: {
            id: string;
        };
        body: ReportCommentBody;
        response: CommentReportReceipt;
    };
    'POST /api/comments/:id/links/:index/check': {
        params: {
            id: string;
            index: string;
        };
        response: CommentLinkCheck;
    };
    'POST /api/submissions/:id/site-report': {
        params: {
            id: string;
        };
        body: SiteReportBody;
        response: SiteReportReceipt;
    };
    'POST /api/submissions/:id/claim': {
        params: {
            id: string;
        };
        body: ClaimBody;
        response: ClaimResponse;
    };
    'GET /api/me': {
        response: MeResponse;
    };
    'GET /api/me/creator-earnings': {
        query: MyCreatorEarningsQuery;
        response: MyCreatorEarningsResponse;
    };
    'GET /api/site/features': {
        query: SiteFeaturesQuery;
        response: SiteFeaturesResponse;
    };
    'POST /api/me/contact': {
        body: ContactBody;
        response: ContactView;
    };
    'POST /api/me/contact/:channel/send': {
        params: {
            channel: ContactChannel;
        };
        body: ContactSendBody;
        response: ContactCodeSent;
    };
    'POST /api/me/contact/:channel/confirm': {
        params: {
            channel: ContactChannel;
        };
        body: ContactConfirmBody;
        response: ContactView;
    };
    'GET /api/me/sessions': {
        response: SessionsResponse;
    };
    'DELETE /api/me/sessions/:id': {
        params: {
            id: string;
        };
        response: RevokeSessionResponse;
    };
    'GET /api/me/discord': {
        response: MeDiscord;
    };
    'DELETE /api/me/discord': {
        response: UnlinkDiscordResponse;
    };
    'GET /api/me/x': {
        response: MeX;
    };
    'POST /api/me/x/link': {
        body: XLinkStartBody;
        response: XLinkStart;
    };
    'DELETE /api/me/x': {
        response: UnlinkXResponse;
    };
    'POST /api/me/step-up': {
        body: StepUpRequest;
        response: StepUpChallenge;
    };
    'GET /api/me/wallets': {
        response: AccountWalletList;
    };
    'POST /api/me/wallets': {
        body: WalletRegisterRequest;
        response: WalletRegistered;
    };
    'GET /api/profiles/:handle': {
        params: {
            handle: string;
        };
        response: PublicProfile;
    };
    'PATCH /api/me/profile': {
        body: ProfilePatchBody;
        response: ProfileSettings;
    };
    'POST /api/me/avatar': {
        body: AvatarUploadForm;
        response: AvatarResponse;
    };
    'DELETE /api/me/avatar': {
        response: AvatarResponse;
    };
    'DELETE /api/admin/profiles/:handle/avatar': {
        params: {
            handle: string;
        };
        response: AvatarResponse;
    };
    'DELETE /api/admin/profiles/:handle/bio': {
        params: {
            handle: string;
        };
        response: BioRemoved;
    };
}
//# sourceMappingURL=community.d.ts.map