// client.webhooks: the URLs the caller's account events are POSTed to, signed (the Standard Webhooks scheme: check
// each message with verifyWebhook, ../webhooks.ts).
//
//   list     GET    /api/agents/me/webhooks              the account's subscriptions (3 at most), and whether the
//                                                         site sends webhooks at all (`available`)
//   create   POST   /api/agents/me/webhooks              a subscription to `url` (https, a public name), of every
//                                                         event type or of `types`: it, pending, and its signing
//                                                         secret, shown this once
//   remove   DELETE /api/agents/me/webhooks/:id
//   verify   POST   /api/agents/me/webhooks/:id/verify   the handshake sent again (a disabled one re-enabled)
//
// The handshake: the site POSTs one signed webhook.verification message, and the endpoint answers 2xx with JSON
// {challenge} echoing it (webhookChallenge); until it has, the subscription is sent nothing else. A site that does
// not send webhooks answers list with `available: false` and every write with a 501 (a MakefunError, status 501,
// webhooks_unavailable), thrown at once, never sent again. Keep the secret where your receiver reads it; the API never shows it again.

import type { BodyOf, ResponseOf } from '../api-types/public.ts';
import type { CallOptions, MakefunClient } from '../client.ts';

export interface WebhooksResource {
  list(options?: CallOptions): Promise<ResponseOf<'GET /api/agents/me/webhooks'>>;
  create(body: BodyOf<'POST /api/agents/me/webhooks'>, options?: CallOptions): Promise<ResponseOf<'POST /api/agents/me/webhooks'>>;
  remove(id: string, options?: CallOptions): Promise<void>;
  verify(id: string, options?: CallOptions): Promise<ResponseOf<'POST /api/agents/me/webhooks/:id/verify'>>;
}

export function webhooksResource(client: MakefunClient): WebhooksResource {
  return {
    list: (options) => client.request('GET /api/agents/me/webhooks', { ...options }),
    create: ({ url, types }, options) => client.request('POST /api/agents/me/webhooks', { ...options, body: { url, ...(types === undefined ? {} : { types }) } }),
    remove: async (id, options) => {
      await client.request('DELETE /api/agents/me/webhooks/:id', { ...options, params: { id } });
    },
    verify: (id, options) => client.request('POST /api/agents/me/webhooks/:id/verify', { ...options, params: { id } }),
  };
}
