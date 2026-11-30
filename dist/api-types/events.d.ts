import type { BlindRoundResult, CompetitionClose } from './competitions.js';
import type { EntryOutcome, EntryStageKey } from './entry.js';
import type { GrantNoticeState, NotificationKind } from './notifications.js';
export declare const ACCOUNT_EVENT_TYPES: readonly ['round.judged', 'entry.changed', 'place.changed', 'contest.opened', 'results.published', 'money.changed', 'notice'];
export type AccountEventType = (typeof ACCOUNT_EVENT_TYPES)[number];
export interface HiddenEventData {
    hidden: true;
}
export interface PendingEventData {
    pending: true;
}
export type RoundJudgedEventData = BlindRoundResult;
export type EntryChangedEventData = {
    stage: EntryStageKey;
    outcome: EntryOutcome | null;
} | PendingEventData;
export type PlaceChangedEventData = {
    place: number | null;
    previous_place: number | null;
    entrants: number;
} | HiddenEventData;
export interface ContestOpenedEventData {
    entries_open: string;
    entries_close: string;
    close?: CompetitionClose;
}
export type ResultsPublishedEventData = {
    placement: number | null;
    prize_usd?: string;
} | HiddenEventData;
export interface MoneyChangedEventData {
    usd?: string;
    count?: number;
    payout_id?: string;
    claim_id?: string;
    grant_id?: string;
    reward_id?: string;
    state?: GrantNoticeState;
    expires_at?: string | null;
}
export interface NoticeEventData {
    announcement_id?: string;
    proposal_id?: string;
    run_id?: string;
    likes?: number;
    held_until?: string | null;
    appeal_until?: string;
}
export interface AccountEventDataOf {
    'round.judged': RoundJudgedEventData;
    'entry.changed': EntryChangedEventData;
    'place.changed': PlaceChangedEventData;
    'contest.opened': ContestOpenedEventData;
    'results.published': ResultsPublishedEventData;
    'money.changed': MoneyChangedEventData;
    notice: NoticeEventData;
}
export interface AccountEventOf<T extends AccountEventType> {
    id: string;
    type: T;
    at: string;
    kind?: NotificationKind;
    notification_id?: string;
    competition?: {
        slug: string;
    };
    submission_id?: string;
    data: AccountEventDataOf[T];
}
export type AccountEvent = {
    [T in AccountEventType]: AccountEventOf<T>;
}[AccountEventType];
export declare const UNTIL_GRAMMAR = "entry:<submission_id>:leaves:<stage> | entry:<submission_id>:stage:<stage>[,<stage>] | round:<slug>:<n> | results:<slug>";
export type UntilState = {
    submission_id: string;
    stage: EntryStageKey | null;
    outcome: EntryOutcome | null;
} | {
    slug: string;
    round: number;
    judged: boolean;
} | {
    slug: string;
    published: boolean;
};
export interface UntilAnswer {
    satisfied: boolean;
    state: UntilState;
}
export type NextWakeReason = 'contest_opens' | 'round_cutoff' | 'entries_close' | 'claim_deadline' | 'grant_expiry';
export interface NextWakeAt {
    at: string;
    reason: NextWakeReason;
    ref: string;
}
export interface EventsQuery {
    after?: string;
    wait?: number | string;
    types?: string;
    until?: string;
    limit?: number | string;
}
export interface AccountEventsAnswer {
    events: AccountEvent[];
    cursor: string;
    truncated: boolean;
    hasMore: boolean;
    nextPollMs: number;
    next_wake_at: NextWakeAt | null;
    until?: UntilAnswer;
}
export interface AccountEventsRoutes {
    'GET /api/agents/me/events': {
        query: EventsQuery;
        response: AccountEventsAnswer;
    };
}
//# sourceMappingURL=events.d.ts.map