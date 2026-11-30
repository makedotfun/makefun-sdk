export declare const PHONE_ODDS_STRIP_EXPERIMENT: 'phone_odds_strip';
export declare const PHONE_ODDS_STRIP_ARMS: readonly ['control', 'strip'];
export type PhoneOddsStripArm = (typeof PHONE_ODDS_STRIP_ARMS)[number];
export declare const PHONE_ODDS_STRIP_SETTING_KEY: 'phone-odds-strip-test';
export interface PhoneOddsStripSetting {
    percent: number;
}
export declare const PHONE_ODDS_STRIP_DEFAULTS: Readonly<PhoneOddsStripSetting>;
export declare const PHONE_ODDS_STRIP_SALT: 'make.fun/phone_odds_strip/v1';
export declare const PHONE_ODDS_STRIP_MAX_SLUGS = 5;
export declare const PHONE_ODDS_STRIP_VERDICT_MIN_EXPOSED = 1000;
export declare const PHONE_ODDS_STRIP_VERDICT_MIN_DAYS = 7;
export interface OddsStripLeader {
    label: string;
    handle: string | null;
    yes_ppm: number;
}
export interface OddsStripMarket {
    slug: string;
    trading_now: boolean;
    entries: number;
    leader: OddsStripLeader;
}
export interface PhoneOddsStripResponse {
    arm: PhoneOddsStripArm | null;
    exposed: boolean;
    visited: boolean;
    markets: OddsStripMarket[];
}
export interface PhoneOddsStripExposureBody {
    slugs: string[];
}
export type PhoneOddsStripVisitBody = Record<string, never>;
export type PhoneOddsStripRate = {
    rate: number;
    low: number;
    high: number;
} | null;
export type PhoneOddsStripDiff = {
    diff: number;
    low: number;
    high: number;
} | null;
export interface PhoneOddsStripArmRow {
    arm: PhoneOddsStripArm;
    exposed: number;
    bettors: number;
    bet_rate: PhoneOddsStripRate;
    hero_bettors: number;
    hero_bet_rate: PhoneOddsStripRate;
    odds_visitors: number;
    odds_visit_rate: PhoneOddsStripRate;
    bet_volume_base_units: string;
    entered: number;
    entered_rate: PhoneOddsStripRate;
}
export type PhoneOddsStripVerdictCall = 'positive' | 'negative' | 'flat' | 'waiting' | 'split_off';
export interface PhoneOddsStripReadout {
    setting: PhoneOddsStripSetting;
    first_exposure_at: string | null;
    share_changed_at: string | null;
    cohort: {
        percent: number | null;
        started_at: string | null;
    };
    earlier_cohorts: {
        exposed: number;
        shares: number[];
    };
    arms: PhoneOddsStripArmRow[];
    strip_vs_control: {
        bet_rate: PhoneOddsStripDiff;
        hero_bet_rate: PhoneOddsStripDiff;
        odds_visit_rate: PhoneOddsStripDiff;
        entered_rate: PhoneOddsStripDiff;
    };
    srm: {
        p: number;
        mismatch: boolean;
    } | null;
    verdict: {
        call: PhoneOddsStripVerdictCall;
        text: string;
    };
}
export interface PhoneOddsStripRoutes {
    'GET /api/home/odds-strip': {
        response: PhoneOddsStripResponse;
    };
    'POST /api/home/odds-strip/exposure': {
        body: PhoneOddsStripExposureBody;
        response: null;
    };
    'POST /api/home/odds-strip/visit': {
        body: PhoneOddsStripVisitBody;
        response: null;
    };
}
export interface AdminPhoneOddsStripRoutes {
    'GET /api/admin/experiments/phone-odds-strip': {
        response: PhoneOddsStripReadout;
    };
    'POST /api/admin/experiments/phone-odds-strip': {
        body: Partial<PhoneOddsStripSetting>;
        response: PhoneOddsStripReadout;
    };
}
//# sourceMappingURL=odds-strip.d.ts.map