import type { Page, PageQuery } from './shared.js';
export interface PublishedRecordCode {
    venue: string;
    label: string;
    url: string;
}
export interface PublishedRecord {
    competition: {
        slug: string;
        title: string;
        url: string;
        resolved_at: string | null;
    };
    winner: {
        handle: string;
        profile_url: string;
    };
    sentence: string | null;
    published_at: string;
    code: PublishedRecordCode[];
}
export type RecordsResponse = Page<PublishedRecord>;
export type RecordsQuery = PageQuery;
export interface RecordsRoutes {
    'GET /api/records': {
        query: RecordsQuery;
        response: RecordsResponse;
    };
}
//# sourceMappingURL=records.d.ts.map