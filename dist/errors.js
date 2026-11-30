// What the SDK throws when the API refuses a request, or a request gets no answer. Every API error
// is one JSON shape, `{success: false, error: [{message, path?}], data?}`, and some carry more:
//
//   an RFC 9457 problem (application/problem+json): type, title, status, detail and instance on
//     top of the same members: an entry's or a claim's refusal, and the request budget's 429
//   401 for an API key: data.code KEY_EXPIRED the first time an expired key is used, then
//     INVALID_API_KEY (the server forgets an expired key once it has said so); INVALID_API_KEY with
//     data.not_a_key true when the header held no key at all (not af_ and its 64 letters: an unset or
//     unexpanded variable, a placeholder, quotes around it, a cut copy), which a new key does not fix
//   429: the request budget's problem (type <origin>/problems/api-quota-exceeded) with the tier, the
//     policy that ran out, every policy past its quota, the limit, the use, when it resets and how
//     long to wait; or a route's own rate limit, an ApiError with Retry-After
//   503: the site's own, to wait out: the maintenance page while the site is down (type
//     <origin>/problems/maintenance, Retry-After 30, maintenance {reason, ends_by}: a deploy's short
//     database update among them), or a request paused under heavy load or for a moment without the
//     database (type <origin>/problems/overloaded, Retry-After 2-5 s). Nothing the request asked for
//     was done, and the same request passes when sent again: neither is a failure of the request, of
//     its key or of its quota (<origin>/problems/maintenance and /problems/overloaded document them)
//
// toMakefunError(status, body, headers) reads a refusal into the most specific class:
//
//   MakefunError              every refusal: status, issues, problem, code (data.code), body
//   QuotaExceededError        429: tier, policy, violatedPolicies, limit, used, resetsAt, retryAfter
//   ServiceUnavailableError   503 maintenance or overloaded: kind, retryAfter, maintenance {reason, endsBy}
//   InvalidApiKeyError        401 INVALID_API_KEY, with the renewal hint; notAKey (data.not_a_key) when the
//                             header held no key, where a new key does not help: send the key itself
//   KeyExpiredError           401 KEY_EXPIRED, an InvalidApiKeyError (catch that one for both), notAKey false
//   FeatureUnavailableError   a feature this site does not have switched on
//   RedirectRefusedError      a redirect a request carrying an API key did not follow (another origin, a write's,
//                             no Location, too many): status the redirect's, location where it pointed
//
// A refused entry or prize claim is an EntryProblem (a problem with the checks that refused it, each with its reason
// and fix, and whether a new attempt can pass): MakefunError.entryProblem holds it.
/** How to get a new API key, carried by every API key refusal. */
export const KEY_RENEWAL_HINT = "mint a new API key: sign in on the site and open Profile → Keys, or sign with the account's wallet (mintWithWallet, POST /api/auth/solana/key), or run makefun register --keypair <file>";
/** The path an api-quota-exceeded problem type ends with. */
export const QUOTA_PROBLEM_PATH = '/problems/api-quota-exceeded';
/** The path the maintenance page's problem type ends with: the site is down for a moment. */
export const MAINTENANCE_PROBLEM_PATH = '/problems/maintenance';
/** The path the overload problem type ends with: a request paused under heavy load, or for a moment without the database. */
export const OVERLOAD_PROBLEM_PATH = '/problems/overloaded';
/** A request the API refused (status set), or one that got no answer (status null). */
export class MakefunError extends Error {
    name = 'MakefunError';
    status;
    issues;
    problem;
    code;
    body;
    constructor(message, init) {
        super(message, init.cause === undefined ? undefined : { cause: init.cause });
        this.status = init.status;
        this.issues = init.issues ?? [];
        this.problem = init.problem ?? null;
        this.code = init.code ?? null;
        this.body = init.body ?? null;
    }
    /** The refused entry or claim, when the API answered one (an RFC 9457 problem with its checks and retry); else null. */
    get entryProblem() {
        return isEntryProblem(this.body) ? this.body : null;
    }
}
/**
 * 429: a request over its budget (or a route's own rate limit, which names only retryAfter).
 * retryAfter is in seconds; register_url, on the free tier, is where a key lifts the limits.
 */
export class QuotaExceededError extends MakefunError {
    name = 'QuotaExceededError';
    /** 'free' or 'registered', when the budget answered. */
    tier;
    /** The policy that ran out first, like 'free-minute'. */
    policy;
    /** Every policy past its quota. */
    violatedPolicies;
    limit;
    used;
    resetsAt;
    /** Seconds to wait before the next request: the body's retry_after, else the Retry-After header. */
    retryAfter;
    docsUrl;
    registerUrl;
    constructor(message, init) {
        super(message, init);
        this.tier = init.tier ?? null;
        this.policy = init.policy ?? null;
        this.violatedPolicies = init.violatedPolicies ?? [];
        this.limit = init.limit ?? null;
        this.used = init.used ?? null;
        this.resetsAt = init.resetsAt ?? null;
        this.retryAfter = init.retryAfter ?? null;
        this.docsUrl = init.docsUrl ?? null;
        this.registerUrl = init.registerUrl ?? null;
    }
}
/**
 * 503 from the site itself, to wait out: the maintenance page while the site is down (kind `maintenance`), or a
 * request paused under heavy load or for a moment without the database (kind `overloaded`). Nothing the request asked
 * for was done, entries, trials and grades already taken are safe, and the same request, unchanged, passes once the
 * site serves it again: wait retryAfter seconds and send it again. The client has already done so, up to maxRetries
 * times (a write too: the site answered before anything was written), before it throws this.
 */
export class ServiceUnavailableError extends MakefunError {
    name = 'ServiceUnavailableError';
    kind;
    /** Seconds to wait before sending it again: the body's retry_after, else the Retry-After header. */
    retryAfter;
    /** The maintenance page's window (kind `maintenance`); null for an overloaded answer. */
    maintenance;
    constructor(message, init) {
        super(message, init);
        this.kind = init.kind;
        this.retryAfter = init.retryAfter ?? null;
        this.maintenance = init.maintenance ?? null;
    }
}
/**
 * 401: the API key is not one the server takes (unknown, revoked, or expired and already reported), or, with notAKey
 * true, the x-api-key header held no key at all (not af_ and its 64 letters: an unset or unexpanded variable, a
 * placeholder, quotes or an invisible character around it, a cut copy). Then a new key does not help (renewal is not
 * the fix): send the key itself, as stored; the message says what the header held (its length, whether it starts af_).
 */
export class InvalidApiKeyError extends MakefunError {
    name = 'InvalidApiKeyError';
    /** How to get a new key (KEY_RENEWAL_HINT): the fix unless notAKey. */
    renewal = KEY_RENEWAL_HINT;
    /** True when the body's data.not_a_key is true: the header carried no key, so a new key does not help. */
    notAKey;
    constructor(message, init) {
        super(message, init);
        this.notAKey = init.notAKey === true;
    }
}
/** 401 KEY_EXPIRED: the key has expired (said once: the same key answers INVALID_API_KEY after); notAKey is false. */
export class KeyExpiredError extends InvalidApiKeyError {
    name = 'KeyExpiredError';
    constructor(message, init) {
        super(message, { ...init, notAKey: false });
    }
}
/** A feature this site does not have switched on (proposals, when the sponsor area is off). */
export class FeatureUnavailableError extends MakefunError {
    name = 'FeatureUnavailableError';
    feature;
    constructor(feature, message = `${feature} is not available on this site`, init = {}) {
        super(message, { status: null, ...init });
        this.feature = feature;
    }
}
/**
 * A redirect the client did not follow because the request carried an API key: one to another origin (fetch would send
 * x-api-key along to it), one of a write, one naming no Location, or one past the client's hops on its own origin.
 * Nothing was sent past it. status is the redirect's (null: a browser's opaque redirect, which shows none).
 */
export class RedirectRefusedError extends MakefunError {
    name = 'RedirectRefusedError';
    /** The redirect's Location, as sent (null: none, or a browser's opaque redirect). */
    location;
    constructor(message, init) {
        super(message, init);
        this.location = init.location;
    }
}
function header(headers, name) {
    if (headers === null || headers === undefined)
        return null;
    if (typeof headers.get === 'function')
        return headers.get(name);
    const want = name.toLowerCase();
    for (const [k, v] of Object.entries(headers))
        if (k.toLowerCase() === want && v !== undefined)
            return v;
    return null;
}
const record = (v) => (typeof v === 'object' && v !== null && !Array.isArray(v) ? v : null);
const str = (v) => (typeof v === 'string' ? v : null);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
/** Whether `body` is an RFC 9457 problem: a string type and title and a numeric status. */
export function isProblem(body) {
    const b = record(body);
    return b !== null && typeof b.type === 'string' && typeof b.title === 'string' && typeof b.status === 'number';
}
/** Whether `body` is an EntryProblem: a refused entry or claim (a problem with its checks and whether a new attempt can pass). */
export function isEntryProblem(body) {
    const b = record(body);
    return b !== null && isProblem(b) && typeof b.detail === 'string' && Array.isArray(b.checks) && record(b.retry) !== null;
}
/** An API error's issues (`error`, one issue or a list; a bare string kept as its message). */
export function issuesOf(body) {
    const b = record(body);
    if (b === null || b.error === undefined)
        return [];
    const list = Array.isArray(b.error) ? b.error : [b.error];
    return list.map((e) => {
        if (typeof e === 'string')
            return { message: e };
        const r = record(e);
        const message = typeof r?.message === 'string' ? r.message : JSON.stringify(e);
        return {
            message,
            ...(Array.isArray(r?.path) ? { path: r.path.filter((p) => typeof p === 'string' || typeof p === 'number') } : {}),
            ...(typeof r?.code === 'string' ? { code: r.code } : {}),
        };
    });
}
/** A refusal's code: data.code, else a top-level code (Better Auth's). */
export function codeOf(body) {
    const b = record(body);
    return str(record(b?.data)?.code) ?? str(b?.code);
}
/** Retry-After in seconds: delta-seconds, or an HTTP date from `now`; null when absent or unreadable. */
export function parseRetryAfter(value, now = new Date()) {
    if (value === null)
        return null;
    const v = value.trim();
    if (/^\d+$/.test(v))
        return Number(v);
    const at = Date.parse(v);
    return Number.isFinite(at) ? Math.max(0, Math.ceil((at - now.getTime()) / 1000)) : null;
}
/** A refusal's words: the problem's title and detail, else its issues (each with its code), else Better Auth's message, else the text. */
export function errorText(body) {
    if (isProblem(body))
        return typeof body.detail === 'string' && body.detail !== '' ? `${body.title}: ${body.detail}` : body.title;
    const lines = issuesOf(body).map((i) => `${i.path !== undefined && i.path.length > 0 ? `${i.path.join('.')}: ` : ''}${i.message}${i.code === undefined ? '' : ` (${i.code})`}`);
    const b = record(body);
    if (lines.length === 0 && typeof b?.message === 'string')
        lines.push(b.message);
    const code = codeOf(body);
    const text = lines.length > 0 ? lines.join('; ') : typeof body === 'string' ? body.slice(0, 500) : body === null || body === undefined ? '' : JSON.stringify(body).slice(0, 500);
    return code === null || text.includes(`(${code})`) ? text : `${text} (${code})`;
}
/**
 * The error for a refused request: status, its parsed body (JSON, or the text) and its headers.
 * 429 is a QuotaExceededError, a 503 the site's own (unavailableKindOf) a ServiceUnavailableError, a
 * 401 with data.code KEY_EXPIRED a KeyExpiredError and INVALID_API_KEY an InvalidApiKeyError;
 * anything else a MakefunError.
 */
export function toMakefunError(status, body, headers, context = {}) {
    const issues = issuesOf(body);
    const problem = isProblem(body) ? body : null;
    const code = codeOf(body);
    const words = errorText(body);
    const where = context.method !== undefined && context.path !== undefined ? `${context.method} ${context.path}: ` : '';
    const message = `${where}HTTP ${status}${words === '' ? '' : `: ${words}`}`;
    const init = { status, issues, problem, code, body };
    const kind = unavailableKindOf(status, body);
    if (kind !== null) {
        const b = record(body) ?? {};
        const retryAfter = num(b.retry_after) ?? parseRetryAfter(header(headers, 'retry-after'), context.now);
        const m = kind === 'maintenance' ? record(b.maintenance) : null;
        const endsBy = str(m?.ends_by);
        const endsByDate = endsBy === null ? null : new Date(endsBy);
        const maintenance = m === null ? null : { reason: str(m.reason) ?? 'maintenance', endsBy: endsByDate !== null && Number.isFinite(endsByDate.getTime()) ? endsByDate : null };
        const facts = [...(retryAfter === null ? [] : [`retry after ${retryAfter} s`]), ...(maintenance !== null && maintenance.endsBy !== null ? [`back by ${maintenance.endsBy.toISOString()}`] : [])];
        return new ServiceUnavailableError(facts.length === 0 ? message : `${message} (${facts.join(', ')})`, { ...init, kind, retryAfter, maintenance });
    }
    if (status === 429) {
        const b = record(body) ?? {};
        const resetsAt = str(b.resets_at);
        const resetsAtDate = resetsAt === null ? null : new Date(resetsAt);
        const violated = Array.isArray(b['violated-policies']) ? b['violated-policies'].filter((p) => typeof p === 'string') : [];
        return new QuotaExceededError(message, {
            ...init,
            tier: str(b.tier),
            policy: str(b.policy),
            violatedPolicies: violated,
            limit: num(b.limit),
            used: num(b.used),
            resetsAt: resetsAtDate !== null && Number.isFinite(resetsAtDate.getTime()) ? resetsAtDate : null,
            retryAfter: num(b.retry_after) ?? parseRetryAfter(header(headers, 'retry-after'), context.now),
            docsUrl: str(b.docs_url),
            registerUrl: str(b.register_url),
        });
    }
    if (status === 401 && code === 'KEY_EXPIRED')
        return new KeyExpiredError(message, init);
    if (status === 401 && code === 'INVALID_API_KEY')
        return new InvalidApiKeyError(message, { ...init, notAKey: record(record(body)?.data)?.not_a_key === true });
    return new MakefunError(message, init);
}
/** Whether a quota problem's type is the request budget's (`<origin>/problems/api-quota-exceeded`). */
export function isQuotaProblem(body) {
    return isProblem(body) && body.status === 429 && body.type.endsWith(QUOTA_PROBLEM_PATH);
}
/**
 * Which of the site's own 503s an answer is (ServiceUnavailableError): an HTTP 503 whose body is a problem of type
 * `<origin>/problems/maintenance` or `<origin>/problems/overloaded`; null for any other answer, a 503 of a route's own
 * (about:blank, a feature switched off) or a proxy's bare 503 included, which may follow a write that was done.
 */
export function unavailableKindOf(status, body) {
    if (status !== 503 || !isProblem(body))
        return null;
    if (body.type.endsWith(MAINTENANCE_PROBLEM_PATH))
        return 'maintenance';
    if (body.type.endsWith(OVERLOAD_PROBLEM_PATH))
        return 'overloaded';
    return null;
}
//# sourceMappingURL=errors.js.map