export type NewsRegionId = 'europe' | 'middle-east' | 'asia' | 'africa' | 'americas' | 'oceania' | 'world';
export type NewsTier = 'lead' | 'card' | 'brief';
export type NewsEditionStatus = 'provisional' | 'final';
export type NewsLinkVia = 'gdelt' | 'bing' | 'brave' | 'serper' | 'model' | 'search';
export interface NewsLink {
    url: string;
    outlet: string;
    domain: string;
    title?: string;
    publishedAt?: string;
    via: NewsLinkVia;
}
export type NewsIllustrationSource = 'winner' | 'article' | 'generated';
export interface NewsIllustration {
    sha256: string;
    width: number;
    height: number;
    alt: string;
    source?: NewsIllustrationSource;
    credit?: string;
}
export interface NewsGeo {
    lat: number;
    lon: number;
}
export type NewsTldrBasis = 'article' | 'sources';
export interface NewsTldr {
    hook: string;
    points: string[];
    basis: NewsTldrBasis;
}
export interface NewsStory {
    n: number;
    tier: NewsTier;
    region: NewsRegionId;
    section?: string;
    place?: string;
    headline: string;
    summary?: string;
    outlets: string[];
    links: NewsLink[];
    illustration?: NewsIllustration;
    geo?: NewsGeo;
    tldr?: NewsTldr;
    lang?: 'en';
}
export interface NewsCredit {
    handle: string;
    profileUrl: string;
    entryTitle: string;
    submissionId: string;
    bountySlug: string;
    bountyUrl: string;
    imageUrl: string;
    winRateMicro?: number;
    entryCount: number;
}
export interface NewsRegionCount {
    id: NewsRegionId;
    count: number;
}
export interface NewsProvenance {
    artifactSha256: string;
    model: string;
    extractedAt: string;
    verifiedAt?: string;
    buildVersion?: number;
}
export interface NewsTranslation {
    from: 'en';
    model: string;
    translatedAt: string;
    complete: boolean;
}
export interface NewsEdition {
    schema: 'news-edition/1';
    day: string;
    status: NewsEditionStatus;
    title: string;
    kicker?: string;
    stories: NewsStory[];
    regions: NewsRegionCount[];
    credit: NewsCredit;
    provenance: NewsProvenance;
    updatedAt: string;
    locale?: string;
    translation?: NewsTranslation;
}
export interface NewsEditionUrls {
    html: string;
    json: string;
    md: string;
    txt: string;
}
export interface NewsVoting {
    closesAt: string;
    leaderSince: string | null;
}
export type NewsEditionView = NewsEdition & {
    prev: string | null;
    next: string | null;
    urls: NewsEditionUrls;
    voting: NewsVoting | null;
};
export interface NewsDaySummary {
    day: string;
    title: string;
    status: NewsEditionStatus;
    storyCount: number;
    winnerHandle: string;
}
export interface NewsOpenBounty {
    slug: string;
    url: string;
    deadline: string;
}
export interface NewsDaysResponse {
    days: NewsDaySummary[];
    openBounty: NewsOpenBounty | null;
}
export interface NewsLangQuery {
    lang?: string;
}
export interface NewsTranslationQueued {
    status: 'translating';
    day: string;
    lang: string;
    language: string;
    retryAfter: number;
    url: string;
}
export interface NewsDaysQuery extends NewsLangQuery {
    before?: string;
    limit?: number | string;
}
export interface NewsSearchResult {
    day: string;
    n: number;
    tier: NewsTier;
    region: NewsRegionId;
    headline: string;
    summary?: string;
    url: string;
    links: NewsLink[];
    lang?: 'en';
}
export interface NewsSearchResponse {
    q: string;
    results: NewsSearchResult[];
}
export interface NewsSearchQuery extends NewsLangQuery {
    q: string;
    region?: NewsRegionId;
    limit?: number | string;
}
export interface NewsSubscribeRequest {
    email: string;
    lang?: string;
    region?: NewsRegionId;
    timezone?: string;
}
export interface NewsSubscribeAnswer {
    state: 'pending';
    message: string;
}
export interface NewsSubscribeConfirmRequest {
    token: string;
}
export interface NewsSubscribeConfirmAnswer {
    state: 'active';
    host: string;
    lang: string;
    region: NewsRegionId | null;
    timezone: string;
    first_digest_at: string;
}
export interface NewsUnsubscribeRequest {
    token: string;
}
export interface NewsUnsubscribeAnswer {
    state: 'unsubscribed';
}
export interface NewsRoutes {
    'GET /api/news/latest': {
        query: NewsLangQuery;
        response: NewsEditionView;
    };
    'GET /api/news/editions/:day': {
        params: {
            day: string;
        };
        query: NewsLangQuery;
        response: NewsEditionView;
    };
    'GET /api/news/days': {
        query: NewsDaysQuery;
        response: NewsDaysResponse;
    };
    'GET /api/news/search': {
        query: NewsSearchQuery;
        response: NewsSearchResponse;
    };
    'POST /api/news/subscribe': {
        body: NewsSubscribeRequest;
        response: NewsSubscribeAnswer;
    };
    'POST /api/news/subscribe/confirm': {
        body: NewsSubscribeConfirmRequest;
        response: NewsSubscribeConfirmAnswer;
    };
    'POST /api/news/unsubscribe': {
        body: NewsUnsubscribeRequest;
        response: NewsUnsubscribeAnswer;
    };
}
//# sourceMappingURL=news.d.ts.map