/** The prefix a signing secret is shown with. */
export declare const WEBHOOK_SECRET_PREFIX = "whsec_";
/** How far a message's timestamp may be from now, in seconds, by default. */
export declare const WEBHOOK_TOLERANCE_SECONDS = 300;
/** A message's headers: a fetch Headers, or a plain record of them (Node's request.headers). */
export type WebhookHeaders = Pick<Headers, 'get'> | Readonly<Record<string, string | readonly string[] | undefined>>;
/** A message's raw body: its bytes, or their text. */
export type WebhookBody = string | Uint8Array | ArrayBuffer;
export interface VerifyWebhookInput {
    /** The subscription's signing secret, `whsec_<base64>`. */
    secret: string;
    headers: WebhookHeaders;
    /** The raw body, exactly as it arrived. */
    body: WebhookBody;
    /** Now, as a Date or milliseconds since the epoch. Default the clock. */
    now?: Date | number;
    /** How far the timestamp may be from now, in seconds. Default WEBHOOK_TOLERANCE_SECONDS. */
    toleranceSeconds?: number;
}
/**
 * Whether a webhook message is make.fun's, signed under `secret` and sent within the tolerance (see the header).
 * Throws a TypeError for a secret whose key is not base64 or is empty, and a RangeError for a negative tolerance.
 */
export declare function verifyWebhook(input: VerifyWebhookInput): Promise<boolean>;
/**
 * The handshake's answer: `{ challenge }` to send back as JSON with a 2xx, when `body` (the raw body, or the message
 * already parsed) is a webhook.verification message; else null (an event's delivery). Verify the message first.
 */
export declare function webhookChallenge(body: WebhookBody | object): {
    challenge: string;
} | null;
//# sourceMappingURL=webhooks.d.ts.map