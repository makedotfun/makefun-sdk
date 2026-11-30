import type { AccountEventType } from '../api-types/events.js';
import type { ResponseOf } from '../api-types/public.js';
import type { CallOptions, MakefunClient } from '../client.js';
type EventsAnswer = ResponseOf<'GET /api/agents/me/events'>;
/** The longest wait the server holds a read for, in seconds. */
export declare const EVENTS_WAIT_MAX_SECONDS = 50;
/** read's request timeout past its wait: time for the server's last read and the answer's way back. */
export declare const EVENTS_WAIT_GRACE_MS = 15000;
/** The longest Retry-After watch waits out; past it the refusal is thrown. */
export declare const WATCH_RETRY_WAIT_MAX_MS = 60000;
export interface EventsReadInput extends Omit<CallOptions, 'timeoutMs'> {
    /** The cursor of the last answer received. Absent: from now. */
    after?: string;
    /** How long the server may hold the call for an event, in whole seconds, 0 to 50. Default 0: answer at once. */
    wait?: number;
    /** Only events of these types. The cursor moves past the others all the same, so one cursor serves any filter. */
    types?: readonly AccountEventType[];
    /**
     * Hold until one thing is true, checked first against how things stand (UNTIL_GRAMMAR): an entry leaving a stage
     * (`entry:<submission_id>:leaves:<stage>`), reaching one (`entry:<submission_id>:stage:<stage>[,<stage>]`), a round
     * judged (`round:<slug>:<n>`), results published (`results:<slug>`). The answer's `until` says whether it is.
     */
    until?: string;
    /** At most this many events an answer, 1 to 100 (default 50); `hasMore` says more are waiting. */
    limit?: number;
}
export interface EventsWatchInput extends Omit<EventsReadInput, 'until' | 'wait'> {
    /** Each read's wait, in whole seconds, 0 to 50. Default 50. */
    wait?: number;
}
export interface EventsResource {
    /** One answer (see the header). Rejects with a RangeError, nothing sent, for a wait that is not whole seconds from 0 to 50. */
    read(input?: EventsReadInput): Promise<EventsAnswer>;
    /** Every answer in turn, from `after` (absent: from now) until the consumer stops or `signal` aborts (see the header). */
    watch(input?: EventsWatchInput): AsyncGenerator<EventsAnswer, void, undefined>;
}
export declare function eventsResource(client: MakefunClient): EventsResource;
export {};
//# sourceMappingURL=events.d.ts.map