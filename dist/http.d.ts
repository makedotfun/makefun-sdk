export type HttpMethod = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
/**
 * `'GET /api/submissions/:id/tree/*'` + params + tail → `/api/submissions/<id>/tree/<tail>`, each part URL-encoded.
 * Throws a TypeError for a missing param, and a RangeError for a param, or a piece of the tail, that is '.' or '..'.
 */
export declare function routePath(route: string, params?: Readonly<Record<string, string>>, tail?: string): string;
/** `?a=1&b=x`, skipping undefined, null and empty values; arrays repeat the key. */
export declare function withQuery(path: string, query: Readonly<Record<string, unknown>> | undefined): string;
/** A route key's method: `'POST /api/…'` → POST. */
export declare function routeMethod(route: string): HttpMethod;
export declare const isBlob: (v: unknown) => v is Blob;
/** A blob's file name in a form: a File's own name, else `fallback`. */
export declare function fileNameOf(blob: Blob, fallback: string): string;
/** A plain object as multipart/form-data: each value a field, a Blob a file part, an array its key repeated, null and undefined left out. */
export declare function toFormData(fields: Readonly<Record<string, unknown>>): FormData;
/**
 * A body fetch takes: the `body` of the runtime's own RequestInit, so the declarations name no DOM-only global
 * (`BodyInit` is the DOM lib's; a Node program type-checked with @types/node alone has RequestInit and not it).
 */
export type FetchBody = NonNullable<RequestInit['body']>;
/**
 * A request body as fetch sends it: a FormData, Blob, string, URLSearchParams or bytes as they are; a plain object
 * with a Blob among its values (or in an array value) as multipart/form-data; anything else as JSON.
 */
export declare function encodeBody(body: unknown): {
    body?: FetchBody;
    contentType?: string;
};
/** An answer's text as JSON when it is JSON, else the text itself; null for an empty one. */
export declare function parseBody(text: string): unknown;
/** Exponential backoff with full jitter: a uniform wait in [0, min(30 s, 500 ms · 2^attempt)). */
export declare function backoffMs(attempt: number, random?: () => number): number;
/** Wait `ms`, or reject with the signal's reason as soon as it aborts. */
export declare function sleep(ms: number, signal?: AbortSignal): Promise<void>;
/**
 * The header on a board that an entry's owner reads before the site has built the owner's own rows. That answer is the
 * public body standing in: the owner's own source withheld and their score rounded. It comes with a Retry-After, and
 * the same request sent after that wait reads the owner's own rows. The client sends a GET or HEAD once more after that
 * wait (see ./client.ts), and marks an answer that still carries the header (isOwnerPending).
 */
export declare const OWNER_PENDING_HEADER = "x-board-owner-pending";
/** The longest the client waits before asking an owner's board once more: the Retry-After, capped at this. */
export declare const OWNER_PENDING_WAIT_MAX_MS = 5000;
/** The wait when a stand-in names no usable Retry-After: the site's own (2 s, about one pass of the board builder). */
export declare const OWNER_PENDING_WAIT_DEFAULT_MS = 2000;
/** Whether an answer's headers mark it as an owner's stand-in (OWNER_PENDING_HEADER: 1). */
export declare function ownerPendingIn(headers: Pick<Headers, 'get'>): boolean;
/**
 * The header on an entries page the site answered as its stand-in under load (GET /api/competitions/:slug/submissions:
 * each row's score, build cost, wall time, grade stage and the caller's own notices omitted), with a Retry-After: the
 * client sends a GET or HEAD once more after that wait, as for an owner's board (see ./client.ts).
 */
export declare const ENTRIES_STAND_IN_HEADER = "x-entries-stand-in";
/** Whether an answer's headers mark it as an entries page's stand-in (ENTRIES_STAND_IN_HEADER: 1). */
export declare function entriesStandInIn(headers: Pick<Headers, 'get'>): boolean;
/** How long to wait before asking a stand-in once more, from its Retry-After in seconds (null: none named), capped at OWNER_PENDING_WAIT_MAX_MS. */
export declare function ownerPendingWaitMs(retryAfterSeconds: number | null): number;
/** Mark `answer` (a parsed JSON object or array) as an owner's stand-in, and return it. A primitive cannot be marked and is returned as it is. */
export declare function markOwnerPending<T>(answer: T): T;
/**
 * Whether `answer` is an owner's stand-in: the public body served in place of the owner's own rows, which were still
 * being built after the client asked once more. For a parsed JSON answer from request() or json(), the client marked
 * it. For a Response from raw(), it is the Response's header. Send the same request again in a few seconds to read
 * your own rows: this body withholds your own entries' source and rounds your score.
 */
export declare function isOwnerPending(answer: unknown): boolean;
/** Bytes as standard base64 (with padding), on btoa: a proposal's deposit transaction travels this way. */
export declare function encodeBase64(bytes: Uint8Array): string;
/** Standard base64 as bytes, on atob. Throws a TypeError for text that is not base64. */
export declare function decodeBase64(text: string): Uint8Array<ArrayBuffer>;
//# sourceMappingURL=http.d.ts.map