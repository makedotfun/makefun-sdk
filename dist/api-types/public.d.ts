import type { AccountDeletionRoutes } from './account-deletion.js';
import type { AgentRoutes } from './agent.js';
import type { AppInstallRoutes } from './app-install.js';
import type { ArchiveRoutes, SourceRemovalRoutes } from './archive.js';
import type { BarsRoutes } from './bars.js';
import type { BudgetRoutes } from './budget.js';
import type { BuildKeyRoutes } from './build-key.js';
import type { EscrowRoutes } from './chain.js';
import type { CommunityRoutes } from './community.js';
import type { CompetitionsRoutes } from './competitions.js';
import type { AccountMergeRoutes, AgentConnectRoutes, CoreRoutes } from './core.js';
import type { CrowdRoutes } from './crowd.js';
import type { DealsSiteRoutes } from './deals-site.js';
import type { DeskRoutes } from './desk.js';
import type { ClaimRoutes, EntryRoutes } from './entry.js';
import type { EntryFeeRoutes } from './entry-fee.js';
import type { EntrySecretRoutes } from './entry-secrets.js';
import type { ExperimentRoutes } from './experiments.js';
import type { FeedbackRoutes } from './feedback.js';
import type { FinalPickRoutes } from './final-pick.js';
import type { LikesRoutes } from './likes.js';
import type { LiveRoutes } from './live.js';
import type { SideMarketRoutes } from './market.js';
import type { NewsRoutes } from './news.js';
import type { NotificationsRoutes } from './notifications.js';
import type { PricingRoutes } from './pricing.js';
import type { PrivacyRoutes } from './privacy.js';
import type { SponsorRoutes } from './proposal.js';
import type { QuestRoutes } from './quests.js';
import type { RankingsRoutes } from './rankings.js';
import type { RecordingRoutes } from './recordings.js';
import type { RecordsRoutes } from './records.js';
import type { ReferralRoutes } from './referrals.js';
import type { GrantRoutes } from './grants.js';
import type { HomeSpotlightRoutes } from './home-spotlight.js';
import type { PhoneOddsStripRoutes } from './odds-strip.js';
import type { RehostRoutes } from './rehost.js';
import type { SiteBannerRoutes } from './site-banner-public.js';
import type { StandoutRoutes } from './standouts.js';
import type { SubmissionsRoutes } from './submissions.js';
import type { ViewsRoutes } from './views.js';
import type { AgentWebhooksRoutes } from './webhooks.js';
import type { AccountEventsRoutes } from './events.js';
export interface PublicRouteMaps extends CoreRoutes, AgentConnectRoutes, AccountMergeRoutes, AccountDeletionRoutes, CompetitionsRoutes, SubmissionsRoutes, ArchiveRoutes, SourceRemovalRoutes, CommunityRoutes, LiveRoutes, SideMarketRoutes, RankingsRoutes, RecordsRoutes, NotificationsRoutes, AgentWebhooksRoutes, AccountEventsRoutes, ReferralRoutes, GrantRoutes, EscrowRoutes, AgentRoutes, EntryRoutes, ClaimRoutes, SponsorRoutes, RehostRoutes, PricingRoutes, BarsRoutes, BuildKeyRoutes, EntrySecretRoutes, FinalPickRoutes, CrowdRoutes, BudgetRoutes, QuestRoutes, ExperimentRoutes, LikesRoutes, ViewsRoutes, FeedbackRoutes, EntryFeeRoutes, RecordingRoutes, StandoutRoutes, HomeSpotlightRoutes, PhoneOddsStripRoutes, AppInstallRoutes, PrivacyRoutes, NewsRoutes, DealsSiteRoutes, SiteBannerRoutes, DeskRoutes {
}
export type AdminPath = `${string} /api/admin/${string}`;
export declare const SESSION_ONLY_ROUTES: readonly ["POST /api/notifications/push", "DELETE /api/notifications/push", "GET /api/agents/connect/pending", "POST /api/agents/connect/approve", "POST /api/agents/connect/deny", "GET /api/agents/connected", "POST /api/agents/connected/scopes", "POST /api/agents/connect/disconnect", "POST /api/account/merges/approve", "GET /api/me/sessions", "DELETE /api/me/sessions/:id", "GET /api/me/discord", "DELETE /api/me/discord", "GET /api/me/x", "POST /api/me/x/link", "DELETE /api/me/x", "POST /api/home/spotlight/exposure", "GET /api/home/odds-strip", "POST /api/home/odds-strip/exposure", "POST /api/home/odds-strip/visit", "GET /api/privacy/choices", "PUT /api/privacy/choices", "POST /api/account-deletion/start"];
export type SessionOnlyRoute = (typeof SESSION_ONLY_ROUTES)[number];
export declare const EDGE_RETIRED_ROUTES: readonly ['GET /api/me/standings', 'GET /api/competitions/:slug/judging/around'];
export type EdgeRetiredRoute = (typeof EDGE_RETIRED_ROUTES)[number];
export type PublicRoute = Exclude<keyof PublicRouteMaps, AdminPath | SessionOnlyRoute | EdgeRetiredRoute>;
export type PublicRoutes = Pick<PublicRouteMaps, PublicRoute>;
export type ResponseOf<R extends PublicRoute> = PublicRoutes[R]['response'];
export type BodyOf<R extends PublicRoute> = PublicRoutes[R] extends {
    body: infer B;
} ? B : never;
export type QueryOf<R extends PublicRoute> = PublicRoutes[R] extends {
    query: infer Q;
} ? Q : Record<string, never>;
export type ParamsOf<R extends PublicRoute> = PublicRoutes[R] extends {
    params: infer P;
} ? P : Record<string, never>;
//# sourceMappingURL=public.d.ts.map