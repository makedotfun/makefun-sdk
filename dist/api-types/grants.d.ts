import type { EntryProblem } from './entry.js';
import type { SolanaCluster } from './chain.js';
import type { Page, PageQuery, TaxForm } from './shared.js';
export type GrantStatus = 'claimable' | 'held' | 'sending' | 'paid' | 'expired' | 'revoked';
export type GrantBatchVia = 'job' | 'admin';
export type GrantMcpToolName = 'list_grants' | 'claim_grant';
export declare const grantUrl: (id: string) => string;
export interface GrantItem {
    id: string;
    token: string;
    mint: string;
    decimals: number;
    amount: string;
    amount_base_units: string;
    reason: string;
    icon: string | null;
    status: GrantStatus;
    expires_at: string | null;
    created_at: string;
    claimed_at: string | null;
    paid_at: string | null;
    tx_signature: string | null;
    explorer_url: string | null;
    hold: string | null;
    destination: string | null;
}
export interface GrantClaimContext {
    tax_details_required: boolean;
    tax_threshold_usd: string;
    pinned_destination: string | null;
    wallets: string[];
    setup: string | null;
}
export interface MyGrantsResponse {
    grants: GrantItem[];
    claim: GrantClaimContext;
}
export interface GrantClaimBody {
    legal_name?: string;
    country?: string;
    tax_form?: TaxForm;
    method?: 'usdc-solana';
    destination: string;
}
export interface GrantClaimResponse {
    status: 'held' | 'sending' | 'paid';
    grant: GrantItem;
}
export interface GrantClaimProblem extends Omit<EntryProblem, 'competition' | 'submission_id' | 'round'> {
    competition: null;
    submission_id: null;
    round: null;
    requirements: string;
    claim_form: string;
}
export interface GrantRoutes {
    'GET /api/me/grants': {
        response: MyGrantsResponse;
    };
    'POST /api/me/grants/:id/claim': {
        params: {
            id: string;
        };
        body: GrantClaimBody;
        response: GrantClaimResponse;
    };
}
export interface GrantToken {
    token: string;
    mint: string;
    decimals: number;
}
export interface GrantCommitted extends GrantToken {
    claimable_base_units: string;
    held_base_units: string;
    sending_base_units: string;
    total_base_units: string;
    short_base_units: string;
}
export interface GrantsWalletSol {
    held_lamports: string;
    floor_lamports: string;
    short: boolean;
}
export interface GrantsWalletResponse {
    address: string | null;
    cluster: SolanaCluster;
    explorer_url: string | null;
    setup: string | null;
    fund: string;
    tokens: GrantToken[];
    balances: {
        sol_lamports: string;
        read_at: string;
        tokens: (GrantToken & {
            base_units: string;
        })[];
    } | null;
    balance_error: string | null;
    sol: GrantsWalletSol | null;
    committed: GrantCommitted[];
}
export interface AdminGrantsQuery extends PageQuery {
    status?: GrantStatus;
    batch?: string;
    handle?: string;
}
export interface AdminGrantRow extends GrantItem {
    batch: {
        id: string;
        key: string;
    };
    user: {
        id: string;
        handle: string;
    };
    legal_name?: never;
    revoked_at: string | null;
    revoke_reason: string | null;
    expired_at: string | null;
    paid_by_handle: string | null;
}
export type AdminGrantBatchesQuery = PageQuery;
export interface AdminGrantBatchTotal {
    token: string;
    decimals: number;
    total_base_units: string;
    paid_base_units: string;
    claimable_base_units: string;
    expired_base_units: string;
    revoked_base_units: string;
}
export interface AdminGrantBatchRow {
    id: string;
    key: string;
    reason: string;
    note: string | null;
    via: GrantBatchVia;
    created_by: {
        handle: string;
    } | null;
    created_at: string;
    grants: number;
    by_status: Record<GrantStatus, number>;
    totals: AdminGrantBatchTotal[];
}
export interface AdminGrantRevokeBody {
    reason: string;
}
export interface AdminGrantExtendBody {
    expires_at: string | null;
}
export type AdminGrantPayBody = Record<string, never>;
export interface AdminGrantPayResult {
    status: 'paid' | 'sending' | 'held';
    signature: string | null;
    why: string | null;
}
export type AdminGrantPayResponse = AdminGrantRow & {
    result: AdminGrantPayResult;
};
export interface AdminGrantRoutes {
    'GET /api/admin/grants/wallet': {
        response: GrantsWalletResponse;
    };
    'GET /api/admin/grants': {
        query: AdminGrantsQuery;
        response: Page<AdminGrantRow>;
    };
    'GET /api/admin/grant-batches': {
        query: AdminGrantBatchesQuery;
        response: Page<AdminGrantBatchRow>;
    };
    'POST /api/admin/grants/:id/revoke': {
        params: {
            id: string;
        };
        body: AdminGrantRevokeBody;
        response: AdminGrantRow;
    };
    'POST /api/admin/grants/:id/extend': {
        params: {
            id: string;
        };
        body: AdminGrantExtendBody;
        response: AdminGrantRow;
    };
    'POST /api/admin/grants/:id/pay': {
        params: {
            id: string;
        };
        body: AdminGrantPayBody;
        response: AdminGrantPayResponse;
    };
}
//# sourceMappingURL=grants.d.ts.map