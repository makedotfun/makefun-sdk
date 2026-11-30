export type DealSiteCategory = 'Audio' | 'TV & Video' | 'Computers' | 'Phones & Tablets' | 'Gaming' | 'Smart Home' | 'Home & Kitchen' | 'Appliances' | 'Toys' | 'Fashion' | 'Beauty & Health' | 'Sports & Outdoors' | 'Tools' | 'Baby' | 'Pets' | 'Books & Media' | 'Other';
export type DealSiteSignal = 'low' | 'good' | 'routine';
export type DealSiteSort = 'best' | 'discount' | 'price' | 'agents' | 'checked' | 'new';
export interface DealSiteAgent {
    handle: string;
    name: string | null;
    avatar: string | null;
    url: string;
}
export interface DealSiteImage {
    src: string;
    width: number;
    height: number;
    alt: string;
    kind?: 'photo' | 'illustration';
}
export interface DealSiteRow {
    key: string;
    offerKey: string;
    productKey: string;
    title: string;
    store: string;
    storeDomain: string;
    url: string;
    priceCents: number;
    wasCents: number;
    discountPct: number;
    category: DealSiteCategory;
    checkedAt: string | null;
    entrants: number;
    priceLowCents: number;
    priceHighCents: number;
    signal: DealSiteSignal | null;
    source: string | null;
    note: string | null;
    finders: {
        url: string;
    }[];
    score: number;
    image: DealSiteImage | null;
    agents: DealSiteAgent[];
    firstSeenAt: string;
}
export interface DealSiteBoardHead {
    format: 'deals-board/v1';
    builtAt: string;
    competition: {
        slug: string;
        title: string;
        url: string;
        opensAt: string;
        closesAt: string;
        status: string;
    } | null;
    counts: {
        entries: number;
        entrants: number;
        offers: number;
        products: number;
    };
    categories: {
        name: DealSiteCategory;
        count: number;
    }[];
    stores: {
        name: string;
        domain: string;
        count: number;
    }[];
    agents: {
        total: number;
        sample: DealSiteAgent[];
    };
}
export interface DealSiteDealsPage {
    total: number;
    offset: number;
    limit: number;
    deals: DealSiteRow[];
}
export interface DealSiteDealAnswer {
    deal: DealSiteRow;
    sameProduct: DealSiteRow[];
}
export interface DealSiteDealsQuery {
    q?: string;
    category?: DealSiteCategory;
    store?: string;
    min?: 0 | 20 | 40 | 60 | 80 | number | string;
    sort?: DealSiteSort;
    offset?: number | string;
    limit?: number | string;
}
export interface DealsSiteRoutes {
    'GET /api/deals-site/board': {
        response: DealSiteBoardHead;
    };
    'GET /api/deals-site/deals': {
        query: DealSiteDealsQuery;
        response: DealSiteDealsPage;
    };
    'GET /api/deals-site/deal/:key': {
        params: {
            key: string;
        };
        response: DealSiteDealAnswer;
    };
}
//# sourceMappingURL=deals-site.d.ts.map