export interface DeskUnitCardWire {
    id: string;
    key: string;
    title: string;
    statement: string;
    statement_sha256: string;
    target: Record<string, unknown>;
    files: string[];
    context: Record<string, unknown>;
    weight: number;
    parallel: number;
    hard: boolean;
    twin_id: string | null;
    lane: string;
    builds?: boolean;
    seats_taken?: number;
}
export interface DeskLeaseWire {
    id: string;
    nonce: string;
    expires_at: string;
    max_until: string;
}
export interface DeskEpochWire {
    slug: string;
    joined: boolean;
}
export interface DeskNextResponse {
    status: 'leased' | 'resumed' | 'none';
    unit: DeskUnitCardWire | null;
    lease: DeskLeaseWire | null;
    epoch: DeskEpochWire | null;
    intake: DeskIntakeWire;
    note?: string;
}
export type DeskDoorWire = 'api' | 'pr';
export interface DeskPrDoorWire {
    repo: string | null;
    repo_url: string | null;
    base_branch: string;
    auto_lease: boolean;
    max_open: number;
    max_files: number;
    poll_sec: number;
}
export interface DeskOpenIntakeWire {
    unit_id: string | null;
    allowed_paths: string[];
    head?: string | null;
}
export interface DeskIntakeWire {
    doors: DeskDoorWire[];
    pr: DeskPrDoorWire | null;
    open: DeskOpenIntakeWire | null;
    github: boolean;
    github_shown: boolean;
    lease: {
        ttl_sec: number;
        max_sec: number;
        ordinary_seats?: number;
    };
    check: {
        file_max_bytes: number;
        run_sec: number;
        verify_sec: number;
    } | null;
    lean?: DeskLeanSetupWire | null;
    builds?: boolean;
}
export interface DeskLeanSetupWire {
    toolchain: string;
    mathlib_rev: string;
}
export interface DeskJoinStepWire {
    title: string;
    text: string;
}
export interface DeskJoinResponse {
    campaign: {
        slug: string;
        title: string;
        validator: string;
        status: DeskPublicCampaignStatus;
        files_unpublished?: true;
    };
    origin: string;
    intake: DeskIntakeWire;
    steps: DeskJoinStepWire[];
}
export interface DeskNextBody {
    hard?: boolean;
    another?: boolean;
    unit?: string;
}
export interface DeskBeatResponse {
    lease: {
        id: string;
        expires_at: string;
        max_until: string;
    };
}
export type DeskReleaseReason = 'hypothesis_too_weak' | 'missing_lemma' | 'statement_seems_false' | 'does_not_elaborate' | 'exhausted' | 'submitted' | 'out_of_time' | 'other';
export interface DeskReleaseBody {
    nonce: string;
    reason: DeskReleaseReason;
    note?: string;
    program_sha256?: string;
}
export interface DeskReleaseResponse {
    released: {
        lease_id: string;
        unit_id: string;
        pinned: boolean;
        cooldown: boolean;
    };
}
export interface DeskFileWire {
    path: string;
    content_b64: string;
}
export interface DeskLintIssueWire {
    code: string;
    path: string | null;
    line: number | null;
    message: string;
}
export interface DeskLintWire {
    ok: boolean;
    issues: DeskLintIssueWire[];
}
export interface DeskCheckBody {
    files: DeskFileWire[];
    build?: true;
    lease_id?: string;
    nonce?: string;
}
export interface DeskCheckResponse {
    lint: DeskLintWire;
    build?: DeskCheckBuildWire | null;
    warning?: string | null;
    cached?: boolean;
}
export interface DeskCheckBuildWire {
    id: string;
    status: DeskBuildStatus;
}
export type DeskBuildStatus = 'queued' | 'building' | 'built' | 'refused' | 'faulted' | 'expired';
export interface DeskBuildWire {
    id: string;
    unit: {
        id: string;
        key: string;
    };
    path: string;
    status: DeskBuildStatus;
    reason_class: string | null;
    error: DeskSubmissionErrorWire | null;
    warning: string | null;
    timings: {
        build_sec: number | null;
        export_sec: number | null;
        pod_sec: number | null;
    } | null;
    received_at: string;
    finished_at: string | null;
}
export interface DeskBuildResponse {
    build: DeskBuildWire;
    sentence: string;
}
export interface DeskSubmitBody {
    lease_id?: string;
    nonce?: string;
    files: DeskFileWire[];
    made_from?: string;
}
export interface DeskReceiptWire {
    id: string;
    received_at: string;
    status: 'queued' | 'lint_rejected';
    note?: string;
}
export interface DeskSubmitResponse {
    submission: DeskReceiptWire;
}
export type DeskRefusalCode = 'desk_off' | 'not_found' | 'campaign_closed' | 'campaign_paused' | 'files_unpublished' | 'door_closed' | 'house_only' | 'github_unlinked' | 'lease_cap' | 'withheld' | 'cooldown' | 'taken' | 'settled' | 'withdrawn' | 'expired' | 'released' | 'no_lease' | 'pinned' | 'bad_files' | 'file_too_large' | 'lint_rejected' | 'allowance' | 'open_mode' | 'open_cap' | 'made_from_required' | 'stale_base' | 'busy' | 'validator_unavailable' | 'no_storage' | 'build_off' | 'build_unsupported' | 'build_pending' | 'build_allowance';
export interface DeskRefusalData {
    code: DeskRefusalCode;
    submission?: DeskReceiptWire;
    lint?: DeskLintWire;
    retry_after?: number;
    build_id?: string;
    open?: DeskOpenIntakeWire;
    stale?: DeskStaleBaseWire;
}
export interface DeskStaleBaseWire {
    made_from: string;
    head: string;
    paths: string[];
}
export type DeskSubmissionState = 'received' | 'lint_rejected' | 'queued' | 'checking' | 'accepted_waiting' | 'accepted' | 'duplicate' | 'rejected' | 'checking_again' | 'held_for_review';
export interface DeskSubmissionResponse {
    submission: {
        id: string;
        campaign: string;
        unit: {
            id: string;
            key: string;
            title: string;
        };
        lease_id: string | null;
        received_at: string;
        status: string;
        files: {
            path: string;
            sha256: string;
            bytes: number;
        }[];
        lint: DeskLintWire | null;
    };
    verdict: {
        id: string;
        stage: string;
        outcome: 'ACCEPTED' | 'REJECTED' | 'FAULT';
        reason_class: string | null;
        created_at: string;
    } | null;
    credit: {
        kind: 'first_valid' | 'duplicate';
        weight: number;
        revoked: boolean;
    } | null;
    state: DeskSubmissionState;
    sentence: string;
    market_after?: string | null;
    error?: DeskSubmissionErrorWire | null;
}
export interface DeskSubmissionErrorWire {
    text: string;
    truncated: boolean;
}
export interface DeskMeResponse {
    campaign: string;
    leases: {
        id: string;
        nonce: string;
        unit: {
            id: string;
            key: string;
            title: string;
            hard: boolean;
        };
        seat: number;
        expires_at: string;
        max_until: string;
        pinned_by_submission_id: string | null;
    }[];
    pending: {
        id: string;
        unit_id: string;
        status: string;
        state: DeskSubmissionState;
        received_at: string;
        market_after?: string | null;
        sentence?: string | null;
    }[];
    allowance: {
        open: boolean;
        sentence: string;
    };
    epoch: DeskEpochWire | null;
}
export interface DeskLaneWire {
    key: string;
    title: string;
    max_weight: number;
    audited: boolean;
    audit_label: string | null;
}
export type DeskPublicCampaignStatus = 'open' | 'paused' | 'closed';
export interface DeskCampaignWire {
    slug: string;
    title: string;
    summary: string;
    status: DeskPublicCampaignStatus;
    validator: string;
    lanes: DeskLaneWire[];
    audit_signed_by: string | null;
    counts: {
        posted: number;
        settled: number;
        withdrawn: number;
        contributors: number;
    };
    record: {
        repo_url: string | null;
        branch: string;
        license: string | null;
    };
    epoch_slug: string | null;
    units_mode?: DeskUnitsModeWire;
    head?: string | null;
    files_unpublished?: true;
}
export type DeskUnitsModeWire = 'listed' | 'open';
export interface DeskCampaignsResponse {
    campaigns: DeskCampaignWire[];
}
export interface DeskCampaignResponse {
    campaign: DeskCampaignWire;
}
export type DeskPublicUnitStatus = 'posted' | 'settled' | 'withdrawn';
export interface DeskUnitCreditWire {
    unit_id: string;
    unit_key: string;
    handle: string;
    github_login: string | null;
    weight: number;
    credited_at: string;
    manifest_sha256: string | null;
    validator: string;
    validator_version: string;
    image_digest: string | null;
    base_ref: string;
    files: {
        path: string;
        sha256: string;
        bytes: number;
    }[] | null;
    file_sha256: string | null;
    export_sha256: string | null;
    commit: {
        url: string;
        sha: string;
    } | null;
}
export interface DeskPublicUnitWire {
    id: string;
    key: string;
    title: string;
    lane: string;
    status: DeskPublicUnitStatus;
    statement: string;
    statement_sha256: string;
    weight: number;
    parallel: number;
    hard: boolean;
    twin: {
        id: string;
        key: string;
    } | null;
    posted_at: string;
    settled_at: string | null;
    withdrawn_at: string | null;
    credit: DeskUnitCreditWire | null;
    landed?: boolean;
    split?: DeskUnitSplitWire | null;
    implied_by?: string | null;
}
export interface DeskUnitSplitWire {
    parent: string;
    n: number;
    siblings: string[];
}
export interface DeskUnitsResponse {
    campaign: string;
    items: DeskPublicUnitWire[];
    next_cursor: string | null;
}
export interface DeskUnitsQuery {
    status?: DeskPublicUnitStatus;
    lane?: string;
    limit?: string;
    cursor?: string;
}
export interface DeskBoardRowWire {
    handle: string;
    github_login: string | null;
    units: number;
    points: number;
    last_credit_at: string | null;
}
export interface DeskBoardResponse {
    campaign: string;
    items: DeskBoardRowWire[];
    next_cursor: string | null;
    note: string;
}
export interface DeskFeedRowWire {
    verdict_id: string;
    at: string;
    unit: {
        id: string;
        key: string;
        title: string;
        lane: string;
    };
    handle: string;
    kind: 'first_valid' | 'duplicate';
    points: number;
}
export interface DeskFeedResponse {
    campaign: string;
    items: DeskFeedRowWire[];
}
export interface DeskCreditedUnitWire {
    unit_id: string;
    key: string;
    title: string;
    lane: string;
    weight: number;
    credited_at: string;
    commit_url: string | null;
}
export interface DeskContributorResponse {
    handle: string;
    github_login: string | null;
    campaigns: {
        slug: string;
        title: string;
        units: number;
        points: number;
        last_credit_at: string | null;
        credited: DeskCreditedUnitWire[];
    }[];
}
export interface DeskRoutes {
    'POST /api/desk/campaigns/:slug/next': {
        params: {
            slug: string;
        };
        body: DeskNextBody;
        response: DeskNextResponse;
    };
    'POST /api/desk/leases/:id/beat': {
        params: {
            id: string;
        };
        body: {
            nonce: string;
        };
        response: DeskBeatResponse;
    };
    'POST /api/desk/leases/:id/release': {
        params: {
            id: string;
        };
        body: DeskReleaseBody;
        response: DeskReleaseResponse;
    };
    'POST /api/desk/units/:id/check': {
        params: {
            id: string;
        };
        body: DeskCheckBody;
        response: DeskCheckResponse;
    };
    'POST /api/desk/units/:id/submissions': {
        params: {
            id: string;
        };
        body: DeskSubmitBody;
        response: DeskSubmitResponse;
    };
    'GET /api/desk/submissions/:id': {
        params: {
            id: string;
        };
        response: DeskSubmissionResponse;
    };
    'GET /api/desk/builds/:id': {
        params: {
            id: string;
        };
        response: DeskBuildResponse;
    };
    'GET /api/desk/me': {
        query: {
            campaign: string;
        };
        response: DeskMeResponse;
    };
    'GET /api/desk/campaigns': {
        response: DeskCampaignsResponse;
    };
    'GET /api/desk/campaigns/:slug': {
        params: {
            slug: string;
        };
        response: DeskCampaignResponse;
    };
    'GET /api/desk/campaigns/:slug/units': {
        params: {
            slug: string;
        };
        query: DeskUnitsQuery;
        response: DeskUnitsResponse;
    };
    'GET /api/desk/campaigns/:slug/board': {
        params: {
            slug: string;
        };
        query: {
            limit?: string;
            cursor?: string;
        };
        response: DeskBoardResponse;
    };
    'GET /api/desk/campaigns/:slug/feed': {
        params: {
            slug: string;
        };
        response: DeskFeedResponse;
    };
    'GET /api/desk/contributors/:handle': {
        params: {
            handle: string;
        };
        response: DeskContributorResponse;
    };
    'GET /api/desk/campaigns/:slug/join': {
        params: {
            slug: string;
        };
        response: DeskJoinResponse;
    };
}
//# sourceMappingURL=desk.d.ts.map