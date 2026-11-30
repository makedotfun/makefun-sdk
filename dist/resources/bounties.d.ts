import type { LeaderboardEntryRead, LeaderboardFeed, LeaderboardQuery, LeaderboardResponse, LeaderboardRunsResponse, LeaderboardWinners } from '../api-types/competitions.js';
import type { QueryOf, ResponseOf } from '../api-types/public.js';
import type { CallOptions, MakefunClient } from '../client.js';
import type { PageItem } from '../paging.js';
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
type TiesAnswer<T> = [T] extends [never] ? never : T extends 'ids' ? LeaderboardResponse : T extends 'runs' ? LeaderboardRunsResponse : LeaderboardResponse | LeaderboardRunsResponse;
/**
 * The board a read that names no `ties` answers: a whole board's rows carry tie_runs (the server's default), a first
 * page's tie_with.
 */
type UnnamedTiesAnswer<R> = [R] extends [never] ? LeaderboardRunsResponse : R extends 'first' ? LeaderboardResponse : R extends 'all' ? LeaderboardRunsResponse : LeaderboardResponse | LeaderboardRunsResponse;
/** What a read naming no `ties` answers: its `rows` decides, and a `rows` typed optionally may be absent (a whole board). */
type UnnamedTies<Q> = [RowsNamed<Q>] extends [never] ? LeaderboardRunsResponse : UnnamedTiesAnswer<RowsNamed<Q>> | (undefined extends FieldOf<Q, 'rows'> ? LeaderboardRunsResponse : never);
/** The `shape` a query type names: 'feed' when it names it, never when it names none (absent, or undefined). */
type ShapeNamed<Q> = Extract<FieldOf<Q, 'shape'>, 'feed'>;
/**
 * What `leaderboard` answers for a query type Q: with `shape: 'feed'`, the feed-shaped board (LeaderboardFeed: each row
 * cut, no tie_runs; whatever `ties` says, and it takes no `rows` but 'all'), a type every whole board the server may
 * answer it instead also meets (an entry's owner, a pool too busy to cut); else the board as WholeBoardAnswer reads Q.
 * A `shape` typed optionally may be absent at the call, so both answers are named.
 */
type LeaderboardAnswer<Q extends LeaderboardQuery> = [ShapeNamed<Q>] extends [never] ? WholeBoardAnswer<Q> : LeaderboardFeed | (undefined extends FieldOf<Q, 'shape'> ? WholeBoardAnswer<Q> : never);
/**
 * What a read naming no `shape` answers for a query type Q: the shape its `ties` names, or, naming none, the shape its
 * `rows` defaults to (a whole board's rows carry tie_runs; a first page's tie_with). A `ties` typed optionally may be
 * absent at the call, so both answers are named. A query naming no `rows` is read by its `ties` first: `[never]`
 * extends every tuple, so it never reaches the winners and entry branches.
 */
type WholeBoardAnswer<Q extends LeaderboardQuery> = [RowsNamed<Q>] extends [never] ? TiesBoardAnswer<Q> : [RowsNamed<Q>] extends ['winners'] ? // `rows: 'winners'` answers the paid rows alone, with no ties whatever `ties` says; an optional `rows` may be absent.
LeaderboardWinners | (undefined extends FieldOf<Q, 'rows'> ? LeaderboardRunsResponse : never) : [RowsNamed<Q>] extends ['entry'] ? // `rows: 'entry'` answers the rows an entry page reads (its lead, its own row), also with no ties.
LeaderboardEntryRead | (undefined extends FieldOf<Q, 'rows'> ? LeaderboardRunsResponse : never) : TiesBoardAnswer<Q>;
/** The board a read of every row or a first page answers: the shape its `ties` names, else its `rows`' default. */
type TiesBoardAnswer<Q> = [TiesNamed<Q>] extends [never] ? UnnamedTies<Q> : TiesAnswer<TiesNamed<Q>> | (undefined extends FieldOf<Q, 'ties'> ? UnnamedTies<Q> : never);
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
export declare function bountiesResource(client: MakefunClient): BountiesResource;
export {};
//# sourceMappingURL=bounties.d.ts.map