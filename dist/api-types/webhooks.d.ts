import type { AccountEvent, AccountEventType } from './events.js';
export declare const WEBHOOK_SUBSCRIPTIONS_MAX = 3;
export declare const WEBHOOK_STATUSES: readonly ['pending', 'active', 'disabled'];
export type WebhookStatus = (typeof WEBHOOK_STATUSES)[number];
export declare const WEBHOOK_VERIFICATION_TYPE = "webhook.verification";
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
    data: {
        challenge: string;
    };
}
export interface AgentWebhooksRoutes {
    'GET /api/agents/me/webhooks': {
        response: WebhookList;
    };
    'POST /api/agents/me/webhooks': {
        body: WebhookCreateBody;
        response: WebhookCreated;
    };
    'DELETE /api/agents/me/webhooks/:id': {
        params: {
            id: string;
        };
        response: null;
    };
    'POST /api/agents/me/webhooks/:id/verify': {
        params: {
            id: string;
        };
        response: WebhookSubscription;
    };
}
//# sourceMappingURL=webhooks.d.ts.map