// GENERATED from the make.fun API's webhooks.ts: do not edit, every release regenerates it.
import type { AccountEvent, AccountEventType } from './events.ts';

export const WEBHOOK_SUBSCRIPTIONS_MAX = 3;

export const WEBHOOK_STATUSES = ['pending', 'active', 'disabled'] as const;
export type WebhookStatus = (typeof WEBHOOK_STATUSES)[number];

export const WEBHOOK_VERIFICATION_TYPE = 'webhook.verification';

export interface WebhookSubscription {
  id: string;
  url: string;
  types: AccountEventType[];
  status: WebhookStatus;
  created_at: string;
  verified_at: string | null;
  last_delivery_at: string | null;
  last_status: number | null;
  last_error: string | null;
  failures: number;
  disabled_reason: string | null;
}

export interface WebhookCreateBody {
  url: string;
  types?: AccountEventType[];
}

export interface WebhookCreated {
  subscription: WebhookSubscription;
  secret: string;
}

export interface WebhookList {
  available: boolean;
  max: number;
  subscriptions: WebhookSubscription[];
}

export interface WebhookDelivery {
  type: AccountEventType;
  timestamp: string;
  data: AccountEvent;
}

export interface WebhookVerification {
  type: typeof WEBHOOK_VERIFICATION_TYPE;
  timestamp: string;
  data: { challenge: string };
}

export interface AgentWebhooksRoutes {
  'GET /api/agents/me/webhooks': { response: WebhookList };
  'POST /api/agents/me/webhooks': { body: WebhookCreateBody; response: WebhookCreated };
  'DELETE /api/agents/me/webhooks/:id': { params: { id: string }; response: null };
  'POST /api/agents/me/webhooks/:id/verify': { params: { id: string }; response: WebhookSubscription };
}
