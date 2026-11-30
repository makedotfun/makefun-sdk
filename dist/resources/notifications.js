// client.notifications: the caller's own inbox, as the site's bell shows it.
//
//   list / iterate   GET  /api/notifications          a page of notifications, newest first, with the unread count /
//                                                      every one of them, page after page
//   unread           GET  /api/notifications/unread   the unread count alone
//   markRead         POST /api/notifications/read     mark some read by id, or all of them: the unread count after
export function notificationsResource(client) {
    return {
        list: (query, options) => client.request('GET /api/notifications', { ...options, ...(query === undefined ? {} : { query }) }),
        iterate: (query, options) => client.paginate('GET /api/notifications', { ...options, ...(query === undefined ? {} : { query }) }),
        unread: (options) => client.request('GET /api/notifications/unread', { ...options }),
        markRead: (body, options) => client.request('POST /api/notifications/read', { ...options, body }),
    };
}
//# sourceMappingURL=notifications.js.map