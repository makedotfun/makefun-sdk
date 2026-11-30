import type { TranscriptSource } from './shared.js';
export interface RecordingStartResponse {
    recording_id: string;
    competition: string;
    format: 'makefun-recording/v2';
    started_at: string;
    chain_seed: string;
}
export interface OpenRecordingsCapData {
    code: 'OPEN_RECORDINGS_CAP';
    max_open: number;
    open: number;
    open_recording_ids: string[];
}
export interface RecordingLeaf {
    tag: string;
    c: string;
}
export interface RecordingTreeDelta {
    set: Array<{
        path: string;
        sha256: string;
    }>;
    removed: string[];
}
export interface RecordingChunkRequest {
    seq: number;
    prev_chain: string;
    leaves: RecordingLeaf[];
    tree: RecordingTreeDelta | null;
}
export interface RecordingChunkResponse {
    seq: number;
    chain: string;
    received_at: string;
}
export interface RecordingChunkConflict {
    success: false;
    error: Array<{
        message: string;
    }>;
    expected_seq: number;
    head_chain: string;
}
export interface RecordingRevealedEntry {
    p: string;
    tag: string;
    salt: string;
    chain: string;
    n: number;
    conv: string;
}
export interface RecordingSkipEntry {
    tag: string;
    chain: string;
    n: number;
    conv: string;
    body: string;
}
export type RecordingRevealEntry = RecordingRevealedEntry | RecordingSkipEntry;
export interface RecordingStartEntry {
    tag: string;
    salt: string;
    chain: string;
    epoch: number;
    records: number;
    baseline: number;
}
export interface RecordingRevealTable {
    format: 'makefun-recording/v2';
    start?: RecordingStartEntry;
    entries: RecordingRevealEntry[];
}
export interface RecordingDocument {
    archive_path: string;
    source: TranscriptSource;
    sha256: string;
    reveal_sha256: string;
}
export interface RecordingFinishRequest {
    documents: RecordingDocument[];
}
export interface RecordingBlobPutResponse {
    sha256: string;
    bytes: number;
}
export interface RecordingFinishDocument {
    archive_path: string;
    source: TranscriptSource;
    bytes: number;
    sha256: string;
    records: number;
    witnessed: number;
}
export interface RecordingFinishResponse {
    recording_id: string;
    head_chain: string;
    started_at: string;
    sealed_at: string;
    chunks: number;
    leaves: number;
    documents: RecordingFinishDocument[];
}
export interface RecordingSummary {
    recording_id: string;
    competition: string;
    started_at: string;
    sealed_at: string | null;
    chunks: number;
    documents: number;
}
export interface RecordingListResponse {
    recordings: RecordingSummary[];
}
export interface RecordingListQuery {
    competition: string;
}
export interface RecordingRoutes {
    'POST /api/competitions/:slug/recordings': {
        params: {
            slug: string;
        };
        response: RecordingStartResponse;
    };
    'POST /api/recordings/:id/chunks': {
        params: {
            id: string;
        };
        body: RecordingChunkRequest;
        response: RecordingChunkResponse;
    };
    'PUT /api/recordings/:id/blobs': {
        params: {
            id: string;
        };
        response: RecordingBlobPutResponse;
    };
    'GET /api/recordings/:id/blobs/:sha256': {
        params: {
            id: string;
            sha256: string;
        };
        response: RecordingBlobPutResponse;
    };
    'POST /api/recordings/:id/finish': {
        params: {
            id: string;
        };
        body: RecordingFinishRequest;
        response: RecordingFinishResponse;
    };
    'GET /api/recordings': {
        query: RecordingListQuery;
        response: RecordingListResponse;
    };
}
//# sourceMappingURL=recordings.d.ts.map