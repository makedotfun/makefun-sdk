import type { BodyOf, QueryOf, ResponseOf } from '../api-types/public.js';
import type { CallOptions, MakefunClient } from '../client.js';
import type { PageItem } from '../paging.js';
export interface NotificationsResource {
    list(query?: QueryOf<'GET /api/notifications'>, options?: CallOptions): Promise<ResponseOf<'GET /api/notifications'>>;
    iterate(query?: QueryOf<'GET /api/notifications'>, options?: CallOptions): AsyncGenerator<PageItem<'GET /api/notifications'>, void, undefined>;
    unread(options?: CallOptions): Promise<ResponseOf<'GET /api/notifications/unread'>>;
    /** `{ ids }` marks those read, `{ all: true }` every one: the unread count after. */
    markRead(body: BodyOf<'POST /api/notifications/read'>, options?: CallOptions): Promise<ResponseOf<'POST /api/notifications/read'>>;
}
export declare function notificationsResource(client: MakefunClient): NotificationsResource;
//# sourceMappingURL=notifications.d.ts.map