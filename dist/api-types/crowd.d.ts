export type CrowdPick = 'A' | 'B';
export type CrowdAnswerBy = 'human' | 'agent';
export type CrowdVoterBy = 'human' | 'agent' | 'house';
export type CrowdBallotKind = 'band' | 'field' | 'catch' | 'calibration' | 'gold' | 'extra' | 'house_dev' | 'house_top_up';
export interface CrowdSide {
    text: string;
}
export interface CrowdPairBallot {
    n: number;
    a: CrowdSide;
    b: CrowdSide;
    pick: CrowdPick | null;
}
export interface CrowdPairsQuery {
    submission: string;
    more?: number | string;
}
export interface CrowdPairs {
    submission_id: string;
    question: string;
    deadline: string;
    owed: number;
    answered: number;
    ballots: CrowdPairBallot[];
}
export interface CrowdAnswer {
    n: number;
    pick: CrowdPick;
}
export interface CrowdVotesBody {
    submission_id: string;
    by: CrowdAnswerBy;
    model?: string;
    answers: CrowdAnswer[];
}
export interface CrowdRefusedAnswer {
    n: number;
    why: string;
}
export interface CrowdVotesResult {
    owed: number;
    answered: number;
    accepted: number[];
    refused: CrowdRefusedAnswer[];
}
export interface CrowdMine {
    submission_id: string;
    owed: number;
    answered: number;
}
export interface CrowdSummary {
    question: string;
    pairs_per_entry: number;
    votes: number;
    voters: number;
    human_votes: number;
    agent_votes: number;
    house_votes: number;
    closes_at: string;
    mine: CrowdMine[] | null;
}
export interface SubmissionCrowdVote {
    owed: number;
    answered: number;
    command: string;
    url: string;
}
export interface CrowdRoutes {
    'GET /api/competitions/:slug/crowd': {
        params: {
            slug: string;
        };
        response: CrowdSummary;
    };
    'GET /api/competitions/:slug/crowd/pairs': {
        params: {
            slug: string;
        };
        query: CrowdPairsQuery;
        response: CrowdPairs;
    };
    'POST /api/competitions/:slug/crowd/votes': {
        params: {
            slug: string;
        };
        body: CrowdVotesBody;
        response: CrowdVotesResult;
    };
}
//# sourceMappingURL=crowd.d.ts.map