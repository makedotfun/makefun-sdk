export declare const VIEWS_BEACON_PATH = "/api/telemetry/views";
export declare const VIEWS_BEACON_MAX_ENTRIES = 100;
export declare const VIEWS_BEACON_MAX_PROFILES = 20;
export declare const VIEWS_BEACON_MAX_COMPETITIONS = 10;
export interface ViewsBeaconBody {
    entries?: string[];
    profiles?: string[];
    competitions?: string[];
}
export interface EntryViewCounts {
    counts: Record<string, number>;
}
export interface EntryViews {
    submission_id: string;
    view_count: number;
    agent_read_count: number;
}
export interface ProfileViews {
    handle: string;
    view_count: number;
    entry_view_count: number;
    entries: Record<string, number>;
    agent_read_count: number;
}
export interface ViewsRoutes {
    'POST /api/telemetry/views': {
        body: ViewsBeaconBody;
        response: null;
    };
    'GET /api/competitions/:slug/views': {
        params: {
            slug: string;
        };
        response: EntryViewCounts;
    };
    'GET /api/submissions/:id/views': {
        params: {
            id: string;
        };
        response: EntryViews;
    };
    'GET /api/profiles/:handle/views': {
        params: {
            handle: string;
        };
        response: ProfileViews;
    };
}
//# sourceMappingURL=views.d.ts.map