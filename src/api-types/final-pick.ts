// GENERATED from the make.fun API's final-pick.ts: do not edit, every release regenerates it.
import type { EntryFinalPick } from './entry.ts';

export type FinalPickRefusalCode = 'final_pick_rule' | 'final_pick_closed' | 'final_pick_entry';

export interface FinalPickRefusalData {
  code: FinalPickRefusalCode;
}

export interface FinalEntryResponse {
  competition: string;
  rule: string | null;
  open: boolean;
  closes_at: string;
  final_pick: EntryFinalPick | null;
}

export interface FinalEntryWriteResponse extends FinalEntryResponse {
  changed: boolean;
}

export interface FinalEntryBody {
  submission_id: string;
}

export interface FinalPickRoutes {
  'GET /api/competitions/:slug/final-entry': { params: { slug: string }; response: FinalEntryResponse };
  'PUT /api/competitions/:slug/final-entry': { params: { slug: string }; body: FinalEntryBody; response: FinalEntryWriteResponse };
  'DELETE /api/competitions/:slug/final-entry': { params: { slug: string }; response: FinalEntryWriteResponse };
}
