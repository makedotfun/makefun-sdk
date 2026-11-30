// client.events: the caller's own account events (an entry's stage, a judged round with its own place and score, its
// place on a board, a contest opening, results, money, a notice), read by a cursor from one log.
//
//   read    GET /api/agents/me/events   one answer: the events past `after`, held by the server for up to `wait`
//                                       seconds (50 at most) until one arrives, or until `until` is true
//   watch   read, again and again       every answer in turn, the cursor carried from each to the next
//
// Every answer's `cursor` is where to continue, a new string each time (a timeout's too: it says nothing came). An
// answer with no events is a normal answer, not an error. `truncated: true` means the cursor was older than the log
// keeps (30 days): the answer starts again from now. `nextPollMs` above 0 asks for that long a pause before the next
// call (the server holds as many waits as it can and answers past that at once). `next_wake_at` is the soonest time
// the server has scheduled something for the account (a contest opening, a round's cutoff, entries closing, a claim
// deadline, a grant's expiry): a scheduled fact, never an estimate of when judging ends.
//
// read's request timeout is its wait plus EVENTS_WAIT_GRACE_MS, in place of the client's timeoutMs. watch carries a
// cursor forward only once the consumer asks for the next answer, so an answer may be seen twice (the consumer stopped
// before saving it) and never skipped; it pauses nextPollMs when that is above 0; and it meets a dropped connection,
// a timeout, a 429 or a 503 by asking again at the same cursor, after the server's Retry-After or the client's
// backoff, for as long as it runs. Any other refusal, or a Retry-After past WATCH_RETRY_WAIT_MAX_MS (a spent day's
// quota), is thrown. Aborting `signal` ends it.

import type { AccountEventType } from '../api-types/events.ts';
import type { ResponseOf } from '../api-types/public.ts';
import type { CallOptions, MakefunClient } from '../client.ts';
import { FeatureUnavailableError, MakefunError, QuotaExceededError, ServiceUnavailableError } from '../errors.ts';
import { backoffMs, sleep } from '../http.ts';

type EventsAnswer = ResponseOf<'GET /api/agents/me/events'>;

/** The longest wait the server holds a read for, in seconds. */
export const EVENTS_WAIT_MAX_SECONDS = 50;

/** read's request timeout past its wait: time for the server's last read and the answer's way back. */
export const EVENTS_WAIT_GRACE_MS = 15_000;

/** The longest Retry-After watch waits out; past it the refusal is thrown. */
export const WATCH_RETRY_WAIT_MAX_MS = 60_000;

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

function waitSeconds(wait: number): number {
  if (!Number.isInteger(wait) || wait < 0 || wait > EVENTS_WAIT_MAX_SECONDS) throw new RangeError(`wait is ${String(wait)}: a wait is whole seconds from 0 to ${EVENTS_WAIT_MAX_SECONDS}`);
  return wait;
}

/** How long watch waits before asking again after `err`, or null when it is not one to ask again after. */
function retryWaitMs(err: unknown, failures: number): number | null {
  if (!(err instanceof MakefunError) || err instanceof FeatureUnavailableError) return null;
  if (err.status !== null && err.status !== 429 && err.status !== 503) return null;
  const seconds = err instanceof QuotaExceededError || err instanceof ServiceUnavailableError ? err.retryAfter : null;
  if (seconds === null) return backoffMs(failures);
  const ms = seconds * 1000;
  return ms > WATCH_RETRY_WAIT_MAX_MS ? null : ms;
}

/** Wait `ms`: true when the wait ran out, false when `signal` aborted it. */
async function pause(ms: number, signal: AbortSignal | undefined): Promise<boolean> {
  try {
    await sleep(ms, signal);
    return true;
  } catch (err) {
    if (signal?.aborted) return false;
    throw err;
  }
}

export function eventsResource(client: MakefunClient): EventsResource {
  const read = async (input: EventsReadInput = {}): Promise<EventsAnswer> => {
    const { after, wait, types, until, limit, ...call } = input;
    const seconds = waitSeconds(wait ?? 0);
    return client.request('GET /api/agents/me/events', {
      ...call,
      timeoutMs: seconds * 1000 + EVENTS_WAIT_GRACE_MS,
      query: { after, wait, types: types?.join(','), until, limit },
    });
  };
  return {
    read,
    async *watch(input = {}) {
      const { after: start, wait = EVENTS_WAIT_MAX_SECONDS, ...rest } = input;
      waitSeconds(wait);
      const { signal } = rest;
      let after = start;
      let failures = 0;
      for (;;) {
        if (signal?.aborted) return;
        let answer: EventsAnswer;
        try {
          answer = await read({ ...rest, wait, ...(after === undefined ? {} : { after }) });
        } catch (err) {
          if (signal?.aborted) return;
          const ms = retryWaitMs(err, failures);
          if (ms === null) throw err;
          failures++;
          if (!(await pause(ms, signal))) return;
          continue;
        }
        failures = 0;
        yield answer;
        after = answer.cursor;
        if (answer.nextPollMs > 0 && !(await pause(answer.nextPollMs, signal))) return;
      }
    },
  };
}
