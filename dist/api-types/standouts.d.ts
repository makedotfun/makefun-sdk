import type { JudgeArtifactLink } from './archive.js';
export interface StandoutCompetition {
    slug: string;
    title: string;
}
export interface StandoutEntry {
    submission_id: string;
    title: string | null;
    handle: string | null;
    image: string | null;
    place: number | null;
    competition: StandoutCompetition;
    artifact: JudgeArtifactLink | null;
    play_url: string | null;
    plays: number;
    entry_path: string;
}
export interface StandoutsResponse {
    standouts: StandoutEntry[];
}
export interface EntryPlays {
    submission_id: string;
    plays: number;
}
export interface PlayRoutes {
    'GET /api/submissions/:id/plays': {
        params: {
            id: string;
        };
        response: EntryPlays;
    };
}
export interface StandoutRoutes extends PlayRoutes {
    'GET /api/standouts': {
        response: StandoutsResponse;
    };
}
//# sourceMappingURL=standouts.d.ts.map