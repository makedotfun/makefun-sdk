import type { JudgeArtifactLink } from './archive.js';
import type { HomeSpotlightArm } from './experiments.js';
export { HOME_SPOTLIGHT_ARMS, HOME_SPOTLIGHT_COOKIE, HOME_SPOTLIGHT_EXPERIMENT } from './experiments.js';
export type { HomeSpotlightArm } from './experiments.js';
export declare const HOME_SPOTLIGHT_AUDIENCES: readonly ['signed_in', 'payers'];
export type HomeSpotlightAudience = (typeof HOME_SPOTLIGHT_AUDIENCES)[number];
export declare const HOME_SPOTLIGHT_SETTING_KEY: 'home-spotlight-test';
export interface HomeSpotlightSetting {
    percent: number;
    audience: HomeSpotlightAudience;
}
export declare const HOME_SPOTLIGHT_DEFAULTS: Readonly<HomeSpotlightSetting>;
export declare const HOME_SPOTLIGHT_SALT: 'make.fun/home_spotlight/v1';
export interface HomeMarketLeader {
    outcome_id: number;
    handle: string | null;
    label: string;
    image: string | null;
    profile_path: string | null;
    yes_ppm: number;
    yes_cents: number;
    no_ppm: number;
    no_cents: number;
}
export interface HomeMarketCover {
    submission_id: string;
    title: string | null;
    artifact: JudgeArtifactLink | null;
    entry_path: string;
}
export interface HomeMarketPick {
    competition: {
        slug: string;
        title: string;
    };
    market: string;
    volume_base_units: string;
    volume_24h_base_units: string;
    leader: HomeMarketLeader | null;
    cover: HomeMarketCover | null;
}
export interface HomeSpotlightResponse {
    arm: HomeSpotlightArm | null;
    shown: boolean;
    eligible: boolean;
    browser_percent: number;
    market: HomeMarketPick | null;
}
export type HomeSpotlightExposureBody = Record<string, never>;
export type HomeSpotlightRate = {
    rate: number;
    low: number;
    high: number;
} | null;
export type HomeSpotlightDiff = {
    diff: number;
    low: number;
    high: number;
} | null;
export interface HomeSpotlightArmRow {
    arm: HomeSpotlightArm;
    exposed: number;
    bettors: number;
    bet_rate: HomeSpotlightRate;
    promoted_bettors: number;
    promoted_bet_rate: HomeSpotlightRate;
    bet_volume_base_units: string;
    entered: number;
    entered_rate: HomeSpotlightRate;
}
export interface HomeSpotlightStratum {
    arms: HomeSpotlightArmRow[];
    market_vs_standouts: {
        bet_rate: HomeSpotlightDiff;
        promoted_bet_rate: HomeSpotlightDiff;
        entered_rate: HomeSpotlightDiff;
    };
    srm: {
        p: number;
        mismatch: boolean;
    } | null;
}
export interface HomeSpotlightBrowserArmRow {
    arm: HomeSpotlightArm;
    exposed: number;
    signups: number;
    signup_rate: HomeSpotlightRate;
    bettors: number;
    bet_rate: HomeSpotlightRate;
}
export interface HomeSpotlightReadout {
    setting: HomeSpotlightSetting;
    first_exposure_at: string | null;
    share_changed_at: string | null;
    strata: {
        all: HomeSpotlightStratum;
        payers: HomeSpotlightStratum;
        non_payers: HomeSpotlightStratum;
    };
    browsers: {
        arms: HomeSpotlightBrowserArmRow[];
        market_vs_standouts: {
            signup_rate: HomeSpotlightDiff;
            bet_rate: HomeSpotlightDiff;
        };
        srm: {
            p: number;
            mismatch: boolean;
        } | null;
    };
}
export interface HomeSpotlightRoutes {
    'GET /api/home/spotlight': {
        response: HomeSpotlightResponse;
    };
    'POST /api/home/spotlight/exposure': {
        body: HomeSpotlightExposureBody;
        response: null;
    };
}
export interface AdminHomeSpotlightRoutes {
    'GET /api/admin/experiments/home-spotlight': {
        response: HomeSpotlightReadout;
    };
    'POST /api/admin/experiments/home-spotlight': {
        body: Partial<HomeSpotlightSetting>;
        response: HomeSpotlightReadout;
    };
}
//# sourceMappingURL=home-spotlight.d.ts.map