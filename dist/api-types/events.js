export const ACCOUNT_EVENT_TYPES = [
    'round.judged',
    'entry.changed',
    'place.changed',
    'contest.opened',
    'results.published',
    'money.changed',
    'notice',
];
export const UNTIL_GRAMMAR = 'entry:<submission_id>:leaves:<stage> | entry:<submission_id>:stage:<stage>[,<stage>] | round:<slug>:<n> | results:<slug>';
//# sourceMappingURL=events.js.map