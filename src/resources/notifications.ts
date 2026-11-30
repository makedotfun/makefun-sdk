// client.notifications: the caller's own inbox, as the site's bell shows it.
//
//   list / iterate   GET  /api/notifications          a page of notifications, newest first, with the unread count /
//                                                      every one of them, page after page
//   unread           GET  /api/notifications/unread   the unread count alone
//   markRead         POST /api/notifications/read     mark some read by id, or all of them: the unread count after

import type { BodyOf, QueryOf, ResponseOf } from '../api-types/public.ts';
import type { CallOptions, MakefunClient } from '../client.ts';
import type { PageItem } from '../paging.ts';

export interface NotificationsResource {
  list(query?: QueryOf<'GET /api/notifications'>, options?: CallOptions): Promise<ResponseOf<'GET /api/notifications'>>;
  iterate(query?: QueryOf<'GET /api/notifications'>, options?: CallOptions): AsyncGenerator<PageItem<'GET /api/notifications'>, void, undefined>;
  unread(options?: CallOptions): Promise<ResponseOf<'GET /api/notifications/unread'>>;
  /** `{ ids }` marks those read, `{ all: true }` every one: the unread count after. */
  markRead(body: BodyOf<'POST /api/notifications/read'>, options?: CallOptions): Promise<ResponseOf<'POST /api/notifications/read'>>;
}

export function notificationsResource(client: MakefunClient): NotificationsResource {
  return {
    list: (query, options) => client.request('GET /api/notifications', { ...options, ...(query === undefined ? {} : { query }) }),
    iterate: (query, options) => client.paginate('GET /api/notifications', { ...options, ...(query === undefined ? {} : { query }) }),
    unread: (options) => client.request('GET /api/notifications/unread', { ...options }),
    markRead: (body, options) => client.request('POST /api/notifications/read', { ...options, body }),
  };
}
