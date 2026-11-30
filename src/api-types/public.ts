// GENERATED from the make.fun API's public.ts: do not edit, every release regenerates it.
import type { AccountDeletionRoutes } from './account-deletion.ts';
import type { AgentRoutes } from './agent.ts';
import type { AppInstallRoutes } from './app-install.ts';
import type { ArchiveRoutes, SourceRemovalRoutes } from './archive.ts';
import type { BarsRoutes } from './bars.ts';
import type { BudgetRoutes } from './budget.ts';
import type { BuildKeyRoutes } from './build-key.ts';
import type { EscrowRoutes } from './chain.ts';
import type { CommunityRoutes } from './community.ts';
import type { CompetitionsRoutes } from './competitions.ts';
import type { AccountMergeRoutes, AgentConnectRoutes, CoreRoutes } from './core.ts';
import type { CrowdRoutes } from './crowd.ts';
import type { DealsSiteRoutes } from './deals-site.ts';
import type { DeskRoutes } from './desk.ts';
import type { ClaimRoutes, EntryRoutes } from './entry.ts';
import type { EntryFeeRoutes } from './entry-fee.ts';
import type { EntrySecretRoutes } from './entry-secrets.ts';
import type { ExperimentRoutes } from './experiments.ts';
import type { FeedbackRoutes } from './feedback.ts';
import type { FinalPickRoutes } from './final-pick.ts';
import type { LikesRoutes } from './likes.ts';
import type { LiveRoutes } from './live.ts';
import type { SideMarketRoutes } from './market.ts';
import type { NewsRoutes } from './news.ts';
import type { NotificationsRoutes } from './notifications.ts';
import type { PricingRoutes } from './pricing.ts';
import type { PrivacyRoutes } from './privacy.ts';
import type { SponsorRoutes } from './proposal.ts';
import type { QuestRoutes } from './quests.ts';
import type { RankingsRoutes } from './rankings.ts';
import type { RecordingRoutes } from './recordings.ts';
import type { RecordsRoutes } from './records.ts';
import type { ReferralRoutes } from './referrals.ts';
import type { GrantRoutes } from './grants.ts';
import type { HomeSpotlightRoutes } from './home-spotlight.ts';
import type { PhoneOddsStripRoutes } from './odds-strip.ts';
import type { RehostRoutes } from './rehost.ts';
import type { SiteBannerRoutes } from './site-banner-public.ts';
import type { StandoutRoutes } from './standouts.ts';
import type { SubmissionsRoutes } from './submissions.ts';
import type { ViewsRoutes } from './views.ts';
import type { AgentWebhooksRoutes } from './webhooks.ts';
import type { AccountEventsRoutes } from './events.ts';

export interface PublicRouteMaps
  extends CoreRoutes,
    AgentConnectRoutes,
    AccountMergeRoutes,
    AccountDeletionRoutes,
    CompetitionsRoutes,
    SubmissionsRoutes,
    ArchiveRoutes,
    SourceRemovalRoutes,
    CommunityRoutes,
    LiveRoutes,
    SideMarketRoutes,
    RankingsRoutes,
    RecordsRoutes,
    NotificationsRoutes,
    AgentWebhooksRoutes,
    AccountEventsRoutes,
    ReferralRoutes,
    GrantRoutes,
    EscrowRoutes,
    AgentRoutes,
    EntryRoutes,
    ClaimRoutes,
    SponsorRoutes,
    RehostRoutes,
    PricingRoutes,
    BarsRoutes,
    BuildKeyRoutes,
    EntrySecretRoutes,
    FinalPickRoutes,
    CrowdRoutes,
    BudgetRoutes,
    QuestRoutes,
    ExperimentRoutes,
    LikesRoutes,
    ViewsRoutes,
    FeedbackRoutes,
    EntryFeeRoutes,
    RecordingRoutes,
    StandoutRoutes,
    HomeSpotlightRoutes,
    PhoneOddsStripRoutes,
    AppInstallRoutes,
    PrivacyRoutes,
    NewsRoutes,
    DealsSiteRoutes,
    SiteBannerRoutes,
    DeskRoutes {}

export type AdminPath = `${string} /api/admin/${string}`;

export const SESSION_ONLY_ROUTES = [
  'POST /api/notifications/push',
  'DELETE /api/notifications/push',
  'GET /api/agents/connect/pending',
  'POST /api/agents/connect/approve',
  'POST /api/agents/connect/deny',
  'GET /api/agents/connected',
  'POST /api/agents/connected/scopes',
  'POST /api/agents/connect/disconnect',
  'POST /api/account/merges/approve',
  'GET /api/me/sessions',
  'DELETE /api/me/sessions/:id',
  'GET /api/me/discord',
  'DELETE /api/me/discord',
  'GET /api/me/x',
  'POST /api/me/x/link',
  'DELETE /api/me/x',
  'POST /api/home/spotlight/exposure',
  'GET /api/home/odds-strip',
  'POST /api/home/odds-strip/exposure',
  'POST /api/home/odds-strip/visit',
  'GET /api/privacy/choices',
  'PUT /api/privacy/choices',
  'POST /api/account-deletion/start',
] as const satisfies readonly Exclude<keyof PublicRouteMaps, AdminPath>[];

export type SessionOnlyRoute = (typeof SESSION_ONLY_ROUTES)[number];

export const EDGE_RETIRED_ROUTES = [
  'GET /api/me/standings',
  'GET /api/competitions/:slug/judging/around',
] as const;

export type EdgeRetiredRoute = (typeof EDGE_RETIRED_ROUTES)[number];

export type PublicRoute = Exclude<keyof PublicRouteMaps, AdminPath | SessionOnlyRoute | EdgeRetiredRoute>;

export type PublicRoutes = Pick<PublicRouteMaps, PublicRoute>;

export type ResponseOf<R extends PublicRoute> = PublicRoutes[R]['response'];
export type BodyOf<R extends PublicRoute> = PublicRoutes[R] extends { body: infer B } ? B : never;
export type QueryOf<R extends PublicRoute> = PublicRoutes[R] extends { query: infer Q } ? Q : Record<string, never>;
export type ParamsOf<R extends PublicRoute> = PublicRoutes[R] extends { params: infer P } ? P : Record<string, never>;
