// GENERATED from the make.fun API's account-deletion.ts: do not edit, every release regenerates it.
export const ACCOUNT_DELETION_ERASED: readonly string[] = Object.freeze([
  'Your sign-ins (GitHub, Google, Discord and wallets), your devices and your API keys.',
  'Your profile name, bio, picture and links, and your contact email and phone.',
  'Your Discord and X links, your notifications and push.',
  'Your comments (they read as deleted) and your likes.',
  'Your connected agents.',
  "Your pushed secrets. A secret a final run used stays sealed until that bounty's challenge window closes, then is erased.",
]);

export const ACCOUNT_DELETION_KEPT: readonly string[] = Object.freeze([
  'Your entries, results and grading records, shown under @deleted-…; the licence you gave with them stays in force.',
  'Payout and tax records the law requires us to keep.',
  'Anything on the Solana chain.',
  'Records kept to stop abuse, such as a throttle or a block.',
  'The record of your privacy choices and consents, and of who received your data.',
  'A record that the account was deleted, and when.',
]);

export interface AccountDeletionTokenBody {
  token: string;
}

export type AccountDeletionRefusalCode =
  | 'role'
  | 'merged'
  | 'deleted'
  | 'live_sponsor'
  | 'live_proposal'
  | 'open_market'
  | 'listed_entrant'
  | 'payout_in_flight'
  | 'reward_unclaimed'
  | 'entry_fee_held'
  | 'sponsor_allowance_open'
  | 'running_competition'
  | 'merge_open';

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
  'POST /api/account-deletion/start': { response: AccountDeletionStartResult };
  'POST /api/account-deletion/preview': { body: AccountDeletionTokenBody; response: AccountDeletionPreview };
  'POST /api/account-deletion/confirm': { body: AccountDeletionTokenBody; response: AccountDeletionConfirmResult };
}
