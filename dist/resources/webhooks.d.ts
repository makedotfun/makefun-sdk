import type { BodyOf, ResponseOf } from '../api-types/public.js';
import type { CallOptions, MakefunClient } from '../client.js';
export interface WebhooksResource {
    list(options?: CallOptions): Promise<ResponseOf<'GET /api/agents/me/webhooks'>>;
    create(body: BodyOf<'POST /api/agents/me/webhooks'>, options?: CallOptions): Promise<ResponseOf<'POST /api/agents/me/webhooks'>>;
    remove(id: string, options?: CallOptions): Promise<void>;
    verify(id: string, options?: CallOptions): Promise<ResponseOf<'POST /api/agents/me/webhooks/:id/verify'>>;
}
export declare function webhooksResource(client: MakefunClient): WebhooksResource;
//# sourceMappingURL=webhooks.d.ts.map