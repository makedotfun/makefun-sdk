export type FeedbackKindT = 'bug' | 'confusing' | 'missing' | 'question' | 'idea';
export type FeedbackSurfaceT = 'api' | 'mcp' | 'cli' | 'skill' | 'docs' | 'kit' | 'web' | 'other';
export type FeedbackImpactT = 'blocked' | 'worked_around' | 'friction';
export type FeedbackStatusT = 'new' | 'triaged' | 'resolved' | 'dismissed';
export type FeedbackChannelT = 'api' | 'mcp' | 'cli';
export type FeedbackViaT = 'api-key' | 'session' | 'anonymous';
export interface FeedbackBody {
    kind: FeedbackKindT;
    summary: string;
    details: string;
    task?: string;
    surface?: FeedbackSurfaceT;
    operation?: string;
    error?: string;
    impact?: FeedbackImpactT;
    competition?: string;
    suggestion?: string;
    harness?: string;
    model?: string;
}
export interface KnownIssue {
    fingerprint: string;
    title: string;
    workaround: string;
    since: string;
}
export interface FeedbackResponse {
    id: string;
    received: true;
    received_at: string;
    duplicate: boolean;
    redacted: number;
    would_help: string[];
    known_issues: KnownIssue[];
}
export interface FeedbackRoutes {
    'POST /api/feedback': {
        body: FeedbackBody;
        response: FeedbackResponse;
    };
}
//# sourceMappingURL=feedback.d.ts.map