// Receiving make.fun's webhooks: each message is signed by the Standard Webhooks scheme, and verifyWebhook checks it
// with WebCrypto alone (Node, Workers, Deno, Bun and browsers alike):
//
//   secret     `whsec_` and the base64 of the key, as client.webhooks.create showed it once (the prefix optional)
//   headers    webhook-id (the message's id, the same on every retry of it), webhook-timestamp (Unix seconds) and
//              webhook-signature (one or more `v1,<base64>` entries, space-separated)
//   signature  base64(HMAC-SHA256(key, `${webhook-id}.${webhook-timestamp}.` followed by the raw body bytes))
//
// A message verifies when its timestamp is within toleranceSeconds of now (either way) and any one `v1,` entry equals
// the signature. Every entry is compared, each in constant time and over its whole length, so a prefix of the
// signature, or the signature with more after it, never matches. Hand it the body exactly as it arrived (the bytes, or
// their text): a body parsed and serialised again is not what was signed.
//
// Verify first, then dedupe by webhook-id, so a forged message cannot claim a real one's id. A message may arrive
// twice (a retry after a timeout your endpoint did not see). A payload carries ids, numbers and times, never text to
// act on: read what you need from the API with your key.
//
// webhookChallenge(body) is what the endpoint answers the handshake (the webhook.verification message a subscription
// is sent first, and again on client.webhooks.verify): JSON {challenge} echoing it, with a 2xx.

import { WEBHOOK_VERIFICATION_TYPE, type WebhookVerification } from './api-types/webhooks.ts';
import { decodeBase64, encodeBase64 } from './http.ts';

/** The prefix a signing secret is shown with. */
export const WEBHOOK_SECRET_PREFIX = 'whsec_';

/** How far a message's timestamp may be from now, in seconds, by default. */
export const WEBHOOK_TOLERANCE_SECONDS = 300;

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

const TIMESTAMP = /^\d{1,12}$/;

function headerOf(headers: WebhookHeaders, name: string): string | null {
  if (typeof (headers as Pick<Headers, 'get'>).get === 'function') return (headers as Pick<Headers, 'get'>).get(name);
  for (const [key, value] of Object.entries(headers as Readonly<Record<string, string | readonly string[] | undefined>>)) {
    if (key.toLowerCase() !== name || value === undefined) continue;
    return typeof value === 'string' ? value : value.join(' ');
  }
  return null;
}

function bytesOf(body: WebhookBody): Uint8Array<ArrayBuffer> {
  if (typeof body === 'string') return new TextEncoder().encode(body);
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  return new Uint8Array(body);
}

/** Whether `a` and `b` are the same text, every code unit of the longer one compared whatever the others are. */
function sameText(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (i < a.length ? a.charCodeAt(i) : 0) ^ (i < b.length ? b.charCodeAt(i) : 0);
  return diff === 0;
}

/**
 * Whether a webhook message is make.fun's, signed under `secret` and sent within the tolerance (see the header).
 * Throws a TypeError for a secret whose key is not base64 or is empty, and a RangeError for a negative tolerance.
 */
export async function verifyWebhook(input: VerifyWebhookInput): Promise<boolean> {
  const tolerance = input.toleranceSeconds ?? WEBHOOK_TOLERANCE_SECONDS;
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new RangeError(`toleranceSeconds is ${String(tolerance)}: a tolerance is 0 seconds or more`);
  const encoded = input.secret.startsWith(WEBHOOK_SECRET_PREFIX) ? input.secret.slice(WEBHOOK_SECRET_PREFIX.length) : input.secret;
  let key: Uint8Array<ArrayBuffer>;
  try {
    key = decodeBase64(encoded);
  } catch {
    throw new TypeError('the webhook signing secret is not whsec_ and base64');
  }
  if (key.length === 0) throw new TypeError('the webhook signing secret decodes to no key bytes');

  const id = headerOf(input.headers, 'webhook-id');
  const timestamp = headerOf(input.headers, 'webhook-timestamp');
  const signatures = headerOf(input.headers, 'webhook-signature');
  if (id === null || id === '' || timestamp === null || !TIMESTAMP.test(timestamp) || signatures === null) return false;
  const nowMs = input.now === undefined ? Date.now() : typeof input.now === 'number' ? input.now : input.now.getTime();
  const fresh = Math.abs(Math.floor(nowMs / 1000) - Number(timestamp)) <= tolerance;

  const body = bytesOf(input.body);
  const head = new TextEncoder().encode(`${id}.${timestamp}.`);
  const signed = new Uint8Array(head.length + body.length);
  signed.set(head, 0);
  signed.set(body, head.length);
  const hmac = await globalThis.crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const want = encodeBase64(new Uint8Array(await globalThis.crypto.subtle.sign('HMAC', hmac, signed)));

  let matched = false;
  for (const entry of signatures.split(' ')) {
    if (!entry.startsWith('v1,')) continue;
    const same = sameText(entry.slice(3), want);
    matched = matched || same;
  }
  return fresh && matched;
}

/**
 * The handshake's answer: `{ challenge }` to send back as JSON with a 2xx, when `body` (the raw body, or the message
 * already parsed) is a webhook.verification message; else null (an event's delivery). Verify the message first.
 */
export function webhookChallenge(body: WebhookBody | object): { challenge: string } | null {
  let message: unknown = body;
  if (typeof body === 'string' || body instanceof ArrayBuffer || body instanceof Uint8Array) {
    try {
      message = JSON.parse(typeof body === 'string' ? body : new TextDecoder().decode(body));
    } catch {
      return null;
    }
  }
  if (message === null || typeof message !== 'object') return null;
  const { type, data } = message as Partial<WebhookVerification>;
  if (type !== WEBHOOK_VERIFICATION_TYPE || data === null || typeof data !== 'object' || typeof data.challenge !== 'string') return null;
  return { challenge: data.challenge };
}
