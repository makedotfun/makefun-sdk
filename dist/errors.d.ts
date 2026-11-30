import type { EntryProblem } from './api-types/entry.js';
/** One issue of an API error: what is wrong, and where in the request when it is about a field. */
export interface ApiIssue {
    message: string;
    path?: (string | number)[];
    code?: string;
}
/** An RFC 9457 problem's members, and whatever else it carries. */
export interface ProblemDetails {
    type: string;
    title: string;
    status: number;
    detail?: string;
    instance?: string;
    [member: string]: unknown;
}
/** How to get a new API key, carried by every API key refusal. */
export declare const KEY_RENEWAL_HINT = "mint a new API key: sign in on the site and open Profile \u2192 Keys, or sign with the account's wallet (mintWithWallet, POST /api/auth/solana/key), or run makefun register --keypair <file>";
/** The path an api-quota-exceeded problem type ends with. */
export declare const QUOTA_PROBLEM_PATH = "/problems/api-quota-exceeded";
/** The path the maintenance page's problem type ends with: the site is down for a moment. */
export declare const MAINTENANCE_PROBLEM_PATH = "/problems/maintenance";
/** The path the overload problem type ends with: a request paused under heavy load, or for a moment without the database. */
export declare const OVERLOAD_PROBLEM_PATH = "/problems/overloaded";
export interface MakefunErrorInit {
    /** The HTTP status, or null when no answer came (the network, a timeout, an abort). */
    status: number | null;
    issues?: readonly ApiIssue[];
    problem?: ProblemDetails | null;
    /** data.code (or a top-level code, as Better Auth's refusals carry it). */
    code?: string | null;
    /** The parsed body (JSON, or the text when it is not JSON). */
    body?: unknown;
    cause?: unknown;
}
/** A request the API refused (status set), or one that got no answer (status null). */
export declare class MakefunError extends Error {
    name: string;
    readonly status: number | null;
    readonly issues: readonly ApiIssue[];
    readonly problem: ProblemDetails | null;
    readonly code: string | null;
    readonly body: unknown;
    constructor(message: string, init: MakefunErrorInit);
    /** The refused entry or claim, when the API answered one (an RFC 9457 problem with its checks and retry); else null. */
    get entryProblem(): EntryProblem | null;
}
export interface QuotaExceededInit extends MakefunErrorInit {
    tier?: string | null;
    policy?: string | null;
    violatedPolicies?: readonly string[];
    limit?: number | null;
    used?: number | null;
    resetsAt?: Date | null;
    retryAfter?: number | null;
    docsUrl?: string | null;
    registerUrl?: string | null;
}
/**
 * 429: a request over its budget (or a route's own rate limit, which names only retryAfter).
 * retryAfter is in seconds; register_url, on the free tier, is where a key lifts the limits.
 */
export declare class QuotaExceededError extends MakefunError {
    name: string;
    /** 'free' or 'registered', when the budget answered. */
    readonly tier: string | null;
    /** The policy that ran out first, like 'free-minute'. */
    readonly policy: string | null;
    /** Every policy past its quota. */
    readonly violatedPolicies: readonly string[];
    readonly limit: number | null;
    readonly used: number | null;
    readonly resetsAt: Date | null;
    /** Seconds to wait before the next request: the body's retry_after, else the Retry-After header. */
    readonly retryAfter: number | null;
    readonly docsUrl: string | null;
    readonly registerUrl: string | null;
    constructor(message: string, init: QuotaExceededInit);
}
/** Which of the site's own 503s: the maintenance page, or a request paused under load (or without the database). */
export type UnavailableKind = 'maintenance' | 'overloaded';
/** Why the maintenance page is up, as its problem says. */
export interface MaintenanceWindow {
    /** `database-update` (a deploy's short database update) or `maintenance`. */
    reason: string;
    /** The latest the window lasts, when the page names it (a database update does); else null. */
    endsBy: Date | null;
}
export interface ServiceUnavailableInit extends MakefunErrorInit {
    kind: UnavailableKind;
    retryAfter?: number | null;
    maintenance?: MaintenanceWindow | null;
}
/**
 * 503 from the site itself, to wait out: the maintenance page while the site is down (kind `maintenance`), or a
 * request paused under heavy load or for a moment without the database (kind `overloaded`). Nothing the request asked
 * for was done, entries, trials and grades already taken are safe, and the same request, unchanged, passes once the
 * site serves it again: wait retryAfter seconds and send it again. The client has already done so, up to maxRetries
 * times (a write too: the site answered before anything was written), before it throws this.
 */
export declare class ServiceUnavailableError extends MakefunError {
    name: string;
    readonly kind: UnavailableKind;
    /** Seconds to wait before sending it again: the body's retry_after, else the Retry-After header. */
    readonly retryAfter: number | null;
    /** The maintenance page's window (kind `maintenance`); null for an overloaded answer. */
    readonly maintenance: MaintenanceWindow | null;
    constructor(message: string, init: ServiceUnavailableInit);
}
export interface InvalidApiKeyInit extends MakefunErrorInit {
    /** data.not_a_key: the header held no key at all. */
    notAKey?: boolean;
}
/**
 * 401: the API key is not one the server takes (unknown, revoked, or expired and already reported), or, with notAKey
 * true, the x-api-key header held no key at all (not af_ and its 64 letters: an unset or unexpanded variable, a
 * placeholder, quotes or an invisible character around it, a cut copy). Then a new key does not help (renewal is not
 * the fix): send the key itself, as stored; the message says what the header held (its length, whether it starts af_).
 */
export declare class InvalidApiKeyError extends MakefunError {
    name: string;
    /** How to get a new key (KEY_RENEWAL_HINT): the fix unless notAKey. */
    readonly renewal: string;
    /** True when the body's data.not_a_key is true: the header carried no key, so a new key does not help. */
    readonly notAKey: boolean;
    constructor(message: string, init: InvalidApiKeyInit);
}
/** 401 KEY_EXPIRED: the key has expired (said once: the same key answers INVALID_API_KEY after); notAKey is false. */
export declare class KeyExpiredError extends InvalidApiKeyError {
    name: string;
    constructor(message: string, init: MakefunErrorInit);
}
/** A feature this site does not have switched on (proposals, when the sponsor area is off). */
export declare class FeatureUnavailableError extends MakefunError {
    name: string;
    readonly feature: string;
    constructor(feature: string, message?: string, init?: Partial<MakefunErrorInit>);
}
/**
 * A redirect the client did not follow because the request carried an API key: one to another origin (fetch would send
 * x-api-key along to it), one of a write, one naming no Location, or one past the client's hops on its own origin.
 * Nothing was sent past it. status is the redirect's (null: a browser's opaque redirect, which shows none).
 */
export declare class RedirectRefusedError extends MakefunError {
    name: string;
    /** The redirect's Location, as sent (null: none, or a browser's opaque redirect). */
    readonly location: string | null;
    constructor(message: string, init: MakefunErrorInit & {
        location: string | null;
    });
}
type HeadersLike = Headers | Readonly<Record<string, string | undefined>> | null | undefined;
/** Whether `body` is an RFC 9457 problem: a string type and title and a numeric status. */
export declare function isProblem(body: unknown): body is ProblemDetails;
/** Whether `body` is an EntryProblem: a refused entry or claim (a problem with its checks and whether a new attempt can pass). */
export declare function isEntryProblem(body: unknown): body is EntryProblem;
/** An API error's issues (`error`, one issue or a list; a bare string kept as its message). */
export declare function issuesOf(body: unknown): ApiIssue[];
/** A refusal's code: data.code, else a top-level code (Better Auth's). */
export declare function codeOf(body: unknown): string | null;
/** Retry-After in seconds: delta-seconds, or an HTTP date from `now`; null when absent or unreadable. */
export declare function parseRetryAfter(value: string | null, now?: Date): number | null;
/** A refusal's words: the problem's title and detail, else its issues (each with its code), else Better Auth's message, else the text. */
export declare function errorText(body: unknown): string;
/** Where a refused request went, for the message: `GET /api/competitions: HTTP 429: …`. */
export interface RequestContext {
    method?: string;
    path?: string;
    /** For an HTTP-date Retry-After (default now). */
    now?: Date;
}
/**
 * The error for a refused request: status, its parsed body (JSON, or the text) and its headers.
 * 429 is a QuotaExceededError, a 503 the site's own (unavailableKindOf) a ServiceUnavailableError, a
 * 401 with data.code KEY_EXPIRED a KeyExpiredError and INVALID_API_KEY an InvalidApiKeyError;
 * anything else a MakefunError.
 */
export declare function toMakefunError(status: number, body: unknown, headers?: HeadersLike, context?: RequestContext): MakefunError;
/** Whether a quota problem's type is the request budget's (`<origin>/problems/api-quota-exceeded`). */
export declare function isQuotaProblem(body: unknown): boolean;
/**
 * Which of the site's own 503s an answer is (ServiceUnavailableError): an HTTP 503 whose body is a problem of type
 * `<origin>/problems/maintenance` or `<origin>/problems/overloaded`; null for any other answer, a 503 of a route's own
 * (about:blank, a feature switched off) or a proxy's bare 503 included, which may follow a write that was done.
 */
export declare function unavailableKindOf(status: number, body: unknown): UnavailableKind | null;
export {};
//# sourceMappingURL=errors.d.ts.map