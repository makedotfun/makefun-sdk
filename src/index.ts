// @makedotfun/sdk: the make.fun API from TypeScript, in Node 22.13+ and current browsers. Node-only helpers (a
// keypair file's signer, the credentials file, a client from the environment) are @makedotfun/sdk/node; the
// @solana/kit signer adapter is @makedotfun/sdk/kit.

export { createClient, userAgent } from './client.ts';
export type { CallOptions, ClientOptions, FetchLike, Format, MakefunClient, RawRequestOptions, RequestArgs, RequestOptions, RequestResult } from './client.ts';
export { decodeBase64, encodeBase64, ENTRIES_STAND_IN_HEADER, isOwnerPending, OWNER_PENDING_HEADER, OWNER_PENDING_WAIT_MAX_MS, routeMethod, routePath, toFormData, withQuery } from './http.ts';
export type { FetchBody, HttpMethod } from './http.ts';
export { paginate, pages } from './paging.ts';
export type { PagedRoute, PageItem } from './paging.ts';
export { parseEventStream, stream } from './stream.ts';
export type { RawSseEvent, StreamEventOf, StreamOptions, StreamRoute, StreamRoutes } from './stream.ts';

export {
  codeOf,
  errorText,
  FeatureUnavailableError,
  InvalidApiKeyError,
  isEntryProblem,
  isProblem,
  isQuotaProblem,
  issuesOf,
  KEY_RENEWAL_HINT,
  KeyExpiredError,
  MAINTENANCE_PROBLEM_PATH,
  MakefunError,
  OVERLOAD_PROBLEM_PATH,
  parseRetryAfter,
  QUOTA_PROBLEM_PATH,
  QuotaExceededError,
  RedirectRefusedError,
  ServiceUnavailableError,
  toMakefunError,
  unavailableKindOf,
} from './errors.ts';
export type { ApiIssue, InvalidApiKeyInit, MaintenanceWindow, MakefunErrorInit, ProblemDetails, QuotaExceededInit, RequestContext, ServiceUnavailableInit, UnavailableKind } from './errors.ts';

export { ED25519_PKCS8_PREFIX, isSigner, SignerError, signerFromCryptoKey, signerFromKeypairBytes, signTextBase58 } from './signer.ts';
export type { Signer, WebCryptoKey } from './signer.ts';
export { base58, decodeBase58, encodeBase58, isAddress } from './base58.ts';
export {
  blobSha256,
  BUNDLE_SOURCE_PREFIX,
  ENTRY_MESSAGE_HEADER,
  ENTRY_MESSAGE_HEADER_V2,
  ENTRY_MESSAGE_HEADER_V3,
  ENTRY_NONCE_RE,
  ENTRY_TERMS_FIELD,
  entryDomain,
  EntryManifestError,
  entryMessageFields,
  entryMessageVersion,
  entrySourceKind,
  formatEntryMessage,
  looseTranscriptsSha256,
  newEntryNonce,
  normalizeRepoUrl,
  payoutOf,
  rehostTermsSha256,
  sha256Hex,
  signEntry,
  signEntryMessage,
  templateDomain,
  templateTerms,
  transcriptsSha256,
} from './entry-message.ts';
export type { BundleEntryManifest, EntryManifest, EntryMessageField, RepoEntryManifest, SignedEntry, SignEntryInput } from './entry-message.ts';

export { GA_MAX, KEY_NAME_MAX, keyStatementOf, mintWithWallet, namedSiteOf, REF_MAX, SIGN_IN_STATEMENT, siteIssue, siwsMessage, siwsSiteIssue } from './keys.ts';
export type { MintedApiKey, MintOptions } from './keys.ts';

export { MAX_TITLE_CHARS, usableDelegation } from './resources/entries.ts';
export type { EntriesResource, EntryDelegation, EntryWalletCheck, SubmitEntryInput, SubmittedEntry } from './resources/entries.ts';
export type { BountiesResource, KitOptions } from './resources/bounties.ts';
export type { AgentResource } from './resources/agent.ts';
export type { RankingsResource } from './resources/rankings.ts';
export type { ProfilesResource } from './resources/profiles.ts';
export { depositTransactionIssue, SUGGESTION_WAIT_MS, SuggestionTimeoutError, withdrawTransactionIssue } from './resources/proposals.ts';
export type { DepositExpectation, FundOptions, ProposalsResource, SuggestInput, WaitForSuggestionOptions, WithdrawExpectation, WithdrawOptions } from './resources/proposals.ts';
export type { RegisterWalletInput, WalletsResource } from './resources/wallets.ts';
export type { NotificationsResource } from './resources/notifications.ts';
export { EVENTS_WAIT_GRACE_MS, EVENTS_WAIT_MAX_SECONDS, WATCH_RETRY_WAIT_MAX_MS } from './resources/events.ts';
export type { EventsReadInput, EventsResource, EventsWatchInput } from './resources/events.ts';
export { ACCOUNT_EVENT_TYPES, UNTIL_GRAMMAR } from './api-types/events.ts';
export type * from './api-types/events.ts';
export type { WebhooksResource } from './resources/webhooks.ts';
export { verifyWebhook, WEBHOOK_SECRET_PREFIX, WEBHOOK_TOLERANCE_SECONDS, webhookChallenge } from './webhooks.ts';
export type { VerifyWebhookInput, WebhookBody, WebhookHeaders } from './webhooks.ts';
export { WEBHOOK_SUBSCRIPTIONS_MAX, WEBHOOK_VERIFICATION_TYPE } from './api-types/webhooks.ts';
export type * from './api-types/webhooks.ts';
export {
  BetOutcomeUnknownError,
  betTransactionIssue,
  budgetLimit,
  DEFAULT_SLIPPAGE_PPM,
  MAX_TRADE_COMPUTE_UNITS,
  readSideMarketChain,
  SIDE_MARKET_PROGRAM_IDS,
  sideMarketAddress,
  sideMarketDelta,
  sideMarketTradeAccounts,
  submitFailureOf,
} from './resources/market.ts';
export type { BetCheck, BetExpectation, BetLimitSource, BetOptions, MarketResource, PlacedBet, SideMarketChainFacts, SideMarketFundingView, SideMarketTradeAccounts } from './resources/market.ts';
export {
  ACCOUNT_WALLETS_PATH,
  formatWalletMessage,
  MAX_WALLET_MESSAGE_BYTES,
  parseWalletMessage,
  signWalletMessage,
  WALLET_MESSAGE_HEADER,
  WALLET_MESSAGE_MAX_AGE_MS,
  WALLET_MESSAGE_MAX_SKEW_MS,
  WALLET_NAME_MAX,
  WalletMessageError,
} from './wallet-message.ts';
export type { ParsedWalletMessage, WalletManifest } from './wallet-message.ts';

export { API_KEY_HEADER, DEFAULT_ORIGIN } from './constants.ts';
export { SDK_VERSION } from './version.ts';
export { BUDGET_POLICIES, DRAFT_REVISION, pacingDelayMs, parseRateLimitHeaders } from './budget-policy.ts';
export type { BudgetPolicy, ParsedBudget, PolicyName, Tier } from './budget-policy.ts';

export type * from './types.ts';
