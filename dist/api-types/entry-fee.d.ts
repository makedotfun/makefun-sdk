import type { ApiIssue } from './shared.js';
export type EntryFeeSource = 'wallet' | 'winnings';
export type EntryFeePaymentStatus = 'quoted' | 'sending' | 'paid' | 'expired';
export interface EntryFeePayment {
    id: string;
    source: EntryFeeSource;
    status: EntryFeePaymentStatus;
    amount_base_units: string;
    payer_wallet: string | null;
    refund_wallet: string | null;
    tx_signature: string | null;
    explorer_url: string | null;
    expires_at: string | null;
    paid_at: string | null;
    created_at: string;
}
export interface EntryFeePot {
    base_usd: string;
    fees_usd: string;
    payers: number;
}
export interface EntryFeeCeiling {
    ceiling_usd: string | null;
    ceiling_default?: true;
    spent_usd: string;
    left_usd: string;
    window_hours: number;
    frees_at: string | null;
}
export interface EntryFeePermissions {
    pay_from_wallet: boolean;
    spend_winnings: boolean;
}
export type EntryFeeRefusalCode = 'no_entry_fee' | 'closed' | 'demo' | 'taken_down' | 'not_escrowed' | 'house' | 'already_paid' | 'no_quote' | 'quote_expired' | 'payer_wallet' | 'no_wallet' | 'transaction' | 'not_sent' | 'not_verified' | 'signature_used' | 'insufficient_winnings' | 'quote_open' | 'winnings_unavailable' | 'fee_ceiling' | 'daily_cap' | 'x402_not_offered';
export interface EntryFeeCheckProblem {
    check: 'found' | 'succeeded' | 'mint' | 'vault' | 'fund' | 'creator' | 'amount' | 'payer' | 'binding';
    reason: string;
}
export interface EntryFeeTransactionMismatch {
    kind: 'not_a_transaction' | 'message' | 'unsigned' | 'signature';
    differs: Array<'version' | 'fee_payer' | 'blockhash' | 'accounts' | 'instructions' | 'bytes'>;
    added_programs: string[];
    signed_fee_payer: string | null;
}
export interface EntryFeeProblem {
    type: 'about:blank';
    title: string;
    status: 400 | 403 | 404 | 409 | 422 | 503;
    detail: string;
    instance: string;
    code: EntryFeeRefusalCode;
    fix: string;
    competition: string;
    payment_id: string | null;
    checks: EntryFeeCheckProblem[];
    winnings_available_usd?: string;
    winnings_pending_usd?: string;
    open_quote?: {
        reference: string;
        expires_at: string;
    };
    surplus_id?: string;
    transaction_mismatch?: EntryFeeTransactionMismatch;
    fee_ceiling?: EntryFeeCeiling;
    success: false;
    error: ApiIssue[];
}
export type EntryFeeHousePayerWhyNot = 'off' | 'unavailable' | 'daily_cap' | 'kit_level' | 'account_missing';
export interface EntryFeeHousePayer {
    offered: boolean;
    left_today: number;
    why_not?: {
        code: EntryFeeHousePayerWhyNot;
        detail: string;
    };
}
export interface EntryFeeStatus {
    competition: string;
    amount_usd: string;
    amount_base_units: string;
    fund_percent: number;
    pot_usd: string;
    fund_usd: string;
    fund_note: string | null;
    fund_wallet: string | null;
    fund_account: string | null;
    creator_percent?: number;
    creator_cut_percent?: number;
    creator_usd?: string;
    creator_cut_usd?: string;
    creator_wallet?: string;
    creator_account?: string;
    creator_note?: string;
    creator_to_balance?: true;
    if_no_result?: string;
    mint: string | null;
    decimals: number;
    vault: string | null;
    paid: boolean;
    payment: EntryFeePayment | null;
    paid_total: number;
    pot: EntryFeePot;
    winnings_available_usd: string;
    permissions: EntryFeePermissions;
    fee_ceiling?: EntryFeeCeiling;
    allow_at: string;
    refusal: {
        code: EntryFeeRefusalCode;
        detail: string;
        fix: string;
    } | null;
    house_payer?: EntryFeeHousePayer;
}
export interface EntryFeeTransactionBody {
    payer_wallet?: string;
    fee_payer?: 'house';
}
export interface EntryFeeQuote {
    payment_id: string;
    transaction: string | null;
    last_valid_block_height: string | null;
    reference: string;
    expires_at: string;
    amount_usd: string;
    amount_base_units: string;
    pot_base_units: string;
    fund_base_units: string;
    fund_account: string | null;
    fund_percent: number;
    creator_base_units?: string;
    creator_account?: string;
    creator_percent?: number;
    creator_to_balance?: true;
    mint: string;
    decimals: number;
    vault: string;
    payer_wallet: string | null;
    solana_pay_url: string;
    submit: {
        method: 'POST';
        href: string;
    };
    min_kit_level?: number;
    fee_payer?: string | null;
    fee_payer_kind?: 'wallet' | 'house';
    house_payer?: EntryFeeHousePayer;
}
export type EntryFeeSubmitBody = {
    reference: string;
    transaction: string;
} | {
    reference: string;
    signature: string;
};
export interface EntryFeePaid {
    competition: string;
    payment: EntryFeePayment;
    pot: EntryFeePot;
    paid_total: number;
}
export interface EntryFeeFromWinningsBody {
    refund_wallet?: string;
}
export interface EntryFeeFromWinningsResult {
    payment: EntryFeePayment;
    status: EntryFeeStatus;
}
export interface SolanaPayLabel {
    label: string;
    icon: string;
}
export interface SolanaPayRequestBody {
    account: string;
}
export interface SolanaPayTransaction {
    transaction: string;
    message?: string;
}
export type EntryFeeMcpToolName = 'get_entry_fee' | 'quote_entry_fee' | 'submit_entry_fee' | 'pay_entry_fee_from_winnings';
export interface EntryFeeRoutes {
    'GET /api/competitions/:slug/entry-fee': {
        params: {
            slug: string;
        };
        response: EntryFeeStatus;
    };
    'POST /api/competitions/:slug/entry-fee/transaction': {
        params: {
            slug: string;
        };
        body: EntryFeeTransactionBody;
        response: EntryFeeQuote;
    };
    'POST /api/competitions/:slug/entry-fee/submit': {
        params: {
            slug: string;
        };
        body: EntryFeeSubmitBody;
        response: EntryFeePaid;
    };
    'POST /api/competitions/:slug/entry-fee/from-winnings': {
        params: {
            slug: string;
        };
        body: EntryFeeFromWinningsBody;
        response: EntryFeeFromWinningsResult;
    };
    'GET /api/entry-fees/pay/:reference': {
        params: {
            reference: string;
        };
        response: SolanaPayLabel;
    };
    'POST /api/entry-fees/pay/:reference': {
        params: {
            reference: string;
        };
        body: SolanaPayRequestBody;
        response: SolanaPayTransaction;
    };
    'GET /api/competitions/:slug/entry-fee/x402': {
        params: {
            slug: string;
        };
        response: EntryFeePaid;
    };
    'POST /api/competitions/:slug/entry-fee/x402': {
        params: {
            slug: string;
        };
        response: EntryFeePaid;
    };
}
//# sourceMappingURL=entry-fee.d.ts.map