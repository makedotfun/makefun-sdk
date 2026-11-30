export declare const ACCOUNT_DELETION_ERASED: readonly string[];
export declare const ACCOUNT_DELETION_KEPT: readonly string[];
export interface AccountDeletionTokenBody {
    token: string;
}
export type AccountDeletionRefusalCode = 'role' | 'merged' | 'deleted' | 'live_sponsor' | 'live_proposal' | 'open_market' | 'listed_entrant' | 'payout_in_flight' | 'reward_unclaimed' | 'entry_fee_held' | 'sponsor_allowance_open' | 'running_competition' | 'merge_open';
export interface AccountDeletionRefusalT {
    code: AccountDeletionRefusalCode;
    detail: string;
    competitions?: string[];
}
export interface AccountDeletionPreview {
    state: 'ready' | 'refused' | 'expired' | 'used' | 'done';
    handle: string | null;
    expires_at: string | null;
    erased: string[];
    kept: string[];
    refusals: AccountDeletionRefusalT[];
    apple_sign_in?: true;
}
export interface AccountDeletionConfirmResult {
    state: 'done';
    handle: string;
    kept: string[];
    apple_sign_in?: true;
}
export type AccountDeletionErrorCode = 'not_found' | 'expired' | 'deletion_refused';
export interface AccountDeletionErrorData {
    code: AccountDeletionErrorCode;
    refusals?: AccountDeletionRefusalT[];
}
export interface AccountDeletionStartResult {
    state: 'sent';
    sent_to: string;
    expires_at: string;
}
export type AccountDeletionStartErrorCode = 'deletion_refused' | 'no_email' | 'mail_unavailable' | 'send_failed';
export interface AccountDeletionStartErrorData {
    code: AccountDeletionStartErrorCode;
    refusals?: AccountDeletionRefusalT[];
}
export interface AccountDeletionRoutes {
    'POST /api/account-deletion/start': {
        response: AccountDeletionStartResult;
    };
    'POST /api/account-deletion/preview': {
        body: AccountDeletionTokenBody;
        response: AccountDeletionPreview;
    };
    'POST /api/account-deletion/confirm': {
        body: AccountDeletionTokenBody;
        response: AccountDeletionConfirmResult;
    };
}
//# sourceMappingURL=account-deletion.d.ts.map