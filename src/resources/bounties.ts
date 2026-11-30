// client.bounties: the competitions (bounties) and what each publishes. Every helper answers its route's full
// response type (leaderboard, whose rows' tie shape the query names, included); kit and export answer the raw Response
// (a .tar.gz, JSON Lines), whose body the caller reads.
//
//   list / iterate   GET /api/competitions                       the board, a page / every bounty on it
//   get              GET /api/competitions/:slug                 one bounty: its rules, phases, prizes, dates
//   requirements     GET /api/competitions/:slug/requirements    what an entry needs and how to submit it
//   leaderboard      GET /api/competitions/:slug/leaderboard     the board; its rows carry tie_runs unless `ties: 'ids'`; cut with `shape: 'feed'`
//   result           GET /api/competitions/:slug/result          the posted result and its on-chain facts
//   live             GET /api/competitions/:slug/live            the live board's snapshot (client.stream follows it)
//   comments         GET /api/competitions/:slug/comments        the discussion, a page (iterateComments: all of it)
//   kitManifest      GET /api/competitions/:slug/kit             kit.json: every file of the kit and its sha256
//   kit              GET /c/:slug/kit                            the kit itself, application/gzip
//   export           GET /export/:slug.jsonl                     the results as JSON Lines (application/x-ndjson)
//
// The kit and the export are heavy downloads: each costs a unit of the hour's heavy budget besides a request, and a
// kit download past the server's concurrent-download cap is a 429 (violated policy kit-concurrency) that is retried
// like any other.

import type { LeaderboardEntryRead, LeaderboardFeed, LeaderboardQuery, LeaderboardResponse, LeaderboardRunsResponse, LeaderboardWinners } from '../api-types/competitions.ts';
import type { QueryOf, ResponseOf } from '../api-types/public.ts';
import type { CallOptions, MakefunClient } from '../client.ts';
import type { PageItem } from '../paging.ts';

type R<K extends keyof ResponseMap> = Promise<ResponseMap[K]>;
interface ResponseMap {
  list: ResponseOf<'GET /api/competitions'>;
  get: ResponseOf<'GET /api/competitions/:slug'>;
  requirements: ResponseOf<'GET /api/competitions/:slug/requirements'>;
  leaderboard: ResponseOf<'GET /api/competitions/:slug/leaderboard'>;
  result: ResponseOf<'GET /api/competitions/:slug/result'>;
  live: ResponseOf<'GET /api/competitions/:slug/live'>;
  comments: ResponseOf<'GET /api/competitions/:slug/comments'>;
  kitManifest: ResponseOf<'GET /api/competitions/:slug/kit'>;
}

/** A query's field K as its type declares it, or undefined when it declares none (so a bare or partial query names none). */
type FieldOf<Q, K extends PropertyKey> = K extends keyof Q ? Q[K] : undefined;

/** The `ties` a query type names: 'ids' or 'runs' when it names one, never when it names none (absent, or undefined). */
type TiesNamed<Q> = Extract<FieldOf<Q, 'ties'>, 'ids' | 'runs'>;

/** The `rows` a query type names: 'all', 'first', 'winners' or 'entry' when it names one, never when it names none (absent, or undefined). */
type RowsNamed<Q> = Extract<FieldOf<Q, 'rows'>, 'all' | 'first' | 'winners' | 'entry'>;

/** The board a `ties` value answers: tie_with ('ids'), tie_runs ('runs'), or either for a value that may be both. */
type TiesAnswer<T> = [T] extends [never]
  ? never
  : T extends 'ids'
    ? LeaderboardResponse
    : T extends 'runs'
      ? LeaderboardRunsResponse
      : LeaderboardResponse | LeaderboardRunsResponse;

/**
 * The board a read that names no `ties` answers: a whole board's rows carry tie_runs (the server's default), a first
 * page's tie_with.
 */
type UnnamedTiesAnswer<R> = [R] extends [never]
  ? LeaderboardRunsResponse
  : R extends 'first'
    ? LeaderboardResponse
    : R extends 'all'
      ? LeaderboardRunsResponse
      : LeaderboardResponse | LeaderboardRunsResponse;

/** What a read naming no `ties` answers: its `rows` decides, and a `rows` typed optionally may be absent (a whole board). */
type UnnamedTies<Q> = [RowsNamed<Q>] extends [never]
  ? LeaderboardRunsResponse
  : UnnamedTiesAnswer<RowsNamed<Q>> | (undefined extends FieldOf<Q, 'rows'> ? LeaderboardRunsResponse : never);

/** The `shape` a query type names: 'feed' when it names it, never when it names none (absent, or undefined). */
type ShapeNamed<Q> = Extract<FieldOf<Q, 'shape'>, 'feed'>;

/**
 * What `leaderboard` answers for a query type Q: with `shape: 'feed'`, the feed-shaped board (LeaderboardFeed: each row
 * cut, no tie_runs; whatever `ties` says, and it takes no `rows` but 'all'), a type every whole board the server may
 * answer it instead also meets (an entry's owner, a pool too busy to cut); else the board as WholeBoardAnswer reads Q.
 * A `shape` typed optionally may be absent at the call, so both answers are named.
 */
type LeaderboardAnswer<Q extends LeaderboardQuery> = [ShapeNamed<Q>] extends [never]
  ? WholeBoardAnswer<Q>
  : LeaderboardFeed | (undefined extends FieldOf<Q, 'shape'> ? WholeBoardAnswer<Q> : never);

/**
 * What a read naming no `shape` answers for a query type Q: the shape its `ties` names, or, naming none, the shape its
 * `rows` defaults to (a whole board's rows carry tie_runs; a first page's tie_with). A `ties` typed optionally may be
 * absent at the call, so both answers are named. A query naming no `rows` is read by its `ties` first: `[never]`
 * extends every tuple, so it never reaches the winners and entry branches.
 */
type WholeBoardAnswer<Q extends LeaderboardQuery> = [RowsNamed<Q>] extends [never]
  ? TiesBoardAnswer<Q>
  : [RowsNamed<Q>] extends ['winners']
    ? // `rows: 'winners'` answers the paid rows alone, with no ties whatever `ties` says; an optional `rows` may be absent.
      LeaderboardWinners | (undefined extends FieldOf<Q, 'rows'> ? LeaderboardRunsResponse : never)
    : [RowsNamed<Q>] extends ['entry']
      ? // `rows: 'entry'` answers the rows an entry page reads (its lead, its own row), also with no ties.
        LeaderboardEntryRead | (undefined extends FieldOf<Q, 'rows'> ? LeaderboardRunsResponse : never)
      : TiesBoardAnswer<Q>;

/** The board a read of every row or a first page answers: the shape its `ties` names, else its `rows`' default. */
type TiesBoardAnswer<Q> = [TiesNamed<Q>] extends [never]
  ? UnnamedTies<Q>
  : TiesAnswer<TiesNamed<Q>> | (undefined extends FieldOf<Q, 'ties'> ? UnnamedTies<Q> : never);

export interface KitOptions extends CallOptions {
  /** dev (default) or final, once that phase is finalized. */
  phase?: 'dev' | 'final';
  /** The ETag of a copy fetched before: an unchanged kit answers 304 with no body. */
  ifNoneMatch?: string;
}

export interface BountiesResource {
  /** One page of the board (GET /api/competitions): `status`, `category`, `demo`, `limit`, `cursor`. */
  list(query?: QueryOf<'GET /api/competitions'>, options?: CallOptions): R<'list'>;
  /** Every bounty on the board, page after page. */
  iterate(query?: QueryOf<'GET /api/competitions'>, options?: CallOptions): AsyncGenerator<PageItem<'GET /api/competitions'>, void, undefined>;
  get(slug: string, options?: CallOptions): R<'get'>;
  requirements(slug: string, options?: CallOptions): R<'requirements'>;
  /**
   * A phase's leaderboard. Without `ties` a whole board gives each row `tie_runs` (the server's default:
   * LeaderboardRunsResponse); `ties: 'ids'` gives `tie_with` (LeaderboardResponse), and `ties: 'runs'` gives `tie_runs`.
   * A `rows: 'first'` read naming no `ties` gives `tie_with` (a first page's default), typed here as the board its rows
   * are: its `rest` stubs are the first page's (LeaderboardFirstPage / LeaderboardFirstPageRuns, kept by hand). The
   * site's own web client expands `tie_runs` into `tie_with` as the answer lands; a caller that reads `tie_with` asks
   * `ties: 'ids'`. `shape: 'feed'` gives the board the site's Feed tab reads (LeaderboardFeed: each row cut, no
   * `tie_runs`), or the whole board where the server cannot cut it now, which LeaderboardFeed also types.
   */
  leaderboard<Q extends LeaderboardQuery = Record<never, never>>(slug: string, query?: Q, options?: CallOptions): Promise<LeaderboardAnswer<Q>>;
  result(slug: string, options?: CallOptions): R<'result'>;
  live(slug: string, options?: CallOptions): R<'live'>;
  comments(slug: string, query?: QueryOf<'GET /api/competitions/:slug/comments'>, options?: CallOptions): R<'comments'>;
  iterateComments(slug: string, query?: QueryOf<'GET /api/competitions/:slug/comments'>, options?: CallOptions): AsyncGenerator<PageItem<'GET /api/competitions/:slug/comments'>, void, undefined>;
  kitManifest(slug: string, query?: QueryOf<'GET /api/competitions/:slug/kit'>, options?: CallOptions): R<'kitManifest'>;
  /** The kit (.tar.gz) as the raw Response: 200 with the archive, or 304 when `ifNoneMatch` still matches. */
  kit(slug: string, options?: KitOptions): Promise<Response>;
  /** The results as JSON Lines (one ExportLine per line), as the raw Response. */
  export(slug: string, options?: CallOptions): Promise<Response>;
}

export function bountiesResource(client: MakefunClient): BountiesResource {
  return {
    list: (query, options) => client.request('GET /api/competitions', { ...options, ...(query === undefined ? {} : { query }) }),
    iterate: (query, options) => client.paginate('GET /api/competitions', { ...options, ...(query === undefined ? {} : { query }) }),
    get: (slug, options) => client.request('GET /api/competitions/:slug', { ...options, params: { slug } }),
    requirements: (slug, options) => client.request('GET /api/competitions/:slug/requirements', { ...options, params: { slug } }),
    // The query names which of the route's two answers the server sends (api-types LeaderboardQuery.ties): the cast is
    // that narrowing, made honest by the route's response being their union.
    leaderboard: <Q extends LeaderboardQuery = Record<never, never>>(slug: string, query?: Q, options?: CallOptions) =>
      client.request('GET /api/competitions/:slug/leaderboard', {
        ...options,
        params: { slug },
        ...(query === undefined ? {} : { query }),
      }) as unknown as Promise<LeaderboardAnswer<Q>>,
    result: (slug, options) => client.request('GET /api/competitions/:slug/result', { ...options, params: { slug } }),
    live: (slug, options) => client.request('GET /api/competitions/:slug/live', { ...options, params: { slug } }),
    comments: (slug, query, options) => client.request('GET /api/competitions/:slug/comments', { ...options, params: { slug }, ...(query === undefined ? {} : { query }) }),
    iterateComments: (slug, query, options) => client.paginate('GET /api/competitions/:slug/comments', { ...options, params: { slug }, ...(query === undefined ? {} : { query }) }),
    kitManifest: (slug, query, options) => client.request('GET /api/competitions/:slug/kit', { ...options, params: { slug }, ...(query === undefined ? {} : { query }) }),
    kit: (slug, options = {}) => {
      const { phase, ifNoneMatch, ...call } = options;
      return client.raw('GET', `/c/${encodeURIComponent(slug)}/kit`, {
        ...call,
        accept: 'application/gzip',
        query: { phase },
        ...(ifNoneMatch === undefined ? {} : { headers: { ...call.headers, 'if-none-match': ifNoneMatch } }),
      });
    },
    export: (slug, options) => client.raw('GET', `/export/${encodeURIComponent(slug)}.jsonl`, { ...options, accept: 'application/x-ndjson' }),
  };
}
