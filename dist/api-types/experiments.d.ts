export declare const TUTORIAL_EXPERIMENT: 'tutorial';
export declare const AD_LANDING_EXPERIMENT: 'ad_landing';
export declare const FIRST_WIN_BONUS_EXPERIMENT: 'first_win_bonus';
export declare const HOME_SPOTLIGHT_EXPERIMENT: 'home_spotlight';
export declare const APP_INSTALL_EXPERIMENT: 'app_install';
export declare const APP_INSTALL_FIRST_EXPERIMENT: 'app_install_first';
export declare const LEADERBOARD_CTA_EXPERIMENT: 'leaderboard_cta';
export declare const HOME_HERO_CTA_EXPERIMENT: 'home_hero_cta';
export declare const SIGNUP_LANDING_EXPERIMENT: 'signup_landing';
export type ExperimentKey = typeof TUTORIAL_EXPERIMENT | typeof AD_LANDING_EXPERIMENT | typeof FIRST_WIN_BONUS_EXPERIMENT | typeof HOME_SPOTLIGHT_EXPERIMENT | typeof APP_INSTALL_EXPERIMENT | typeof APP_INSTALL_FIRST_EXPERIMENT | typeof LEADERBOARD_CTA_EXPERIMENT | typeof HOME_HERO_CTA_EXPERIMENT | typeof SIGNUP_LANDING_EXPERIMENT;
export declare const TUTORIAL_ARMS: readonly ['control', 'quick_tour'];
export type TutorialArm = (typeof TUTORIAL_ARMS)[number];
export declare const TUTORIAL_TOUR_ARMS: readonly ['quick_tour'];
export type TutorialTourArm = (typeof TUTORIAL_TOUR_ARMS)[number];
export declare const TUTORIAL_COOKIE: 'mf_ab_tutorial';
export declare const AD_LANDING_ARMS: readonly ['control', 'contest_feed'];
export type AdLandingArm = (typeof AD_LANDING_ARMS)[number];
export declare const AD_LANDING_COOKIE: 'mf_ab_ad_landing';
export declare const FIRST_WIN_BONUS_ARMS: readonly ['control', 'offer'];
export type FirstWinBonusArm = (typeof FIRST_WIN_BONUS_ARMS)[number];
export declare const FIRST_WIN_BONUS_COOKIE: 'mf_ab_first_win_bonus';
export declare const HOME_SPOTLIGHT_ARMS: readonly ['standouts', 'market'];
export type HomeSpotlightArm = (typeof HOME_SPOTLIGHT_ARMS)[number];
export declare const HOME_SPOTLIGHT_COOKIE: 'mf_ab_home_spotlight';
export declare const APP_INSTALL_ARMS: readonly ['control', 'sheet', 'pill'];
export type AppInstallArm = (typeof APP_INSTALL_ARMS)[number];
export declare const APP_INSTALL_COOKIE: 'mf_ab_app_install';
export declare const APP_INSTALL_FIRST_ARMS: readonly ['control', 'first'];
export type AppInstallFirstArm = (typeof APP_INSTALL_FIRST_ARMS)[number];
export declare const APP_INSTALL_FIRST_COOKIE: 'mf_ab_app_install_first';
export declare const LEADERBOARD_CTA_ARMS: readonly ['control', 'cta'];
export type LeaderboardCtaArm = (typeof LEADERBOARD_CTA_ARMS)[number];
export declare const LEADERBOARD_CTA_COOKIE: 'mf_ab_leaderboard_cta';
export declare const HOME_HERO_CTA_ARMS: readonly ['control', 'cta'];
export type HomeHeroCtaArm = (typeof HOME_HERO_CTA_ARMS)[number];
export declare const HOME_HERO_CTA_COOKIE: 'mf_ab_home_hero_cta';
export declare const SIGNUP_LANDING_ARMS: readonly ['control', 'cta'];
export type SignupLandingArm = (typeof SIGNUP_LANDING_ARMS)[number];
export declare const SIGNUP_LANDING_COOKIE: 'mf_ab_signup_landing';
export declare const PAGE_EXPERIMENTS: readonly ["leaderboard_cta", "home_hero_cta", "signup_landing"];
export type PageExperimentKey = (typeof PAGE_EXPERIMENTS)[number];
export declare const EXPERIMENT_DEFS: {
    readonly tutorial: {
        readonly cookie: "mf_ab_tutorial";
        readonly arms: readonly ["control", "quick_tour"];
    };
    readonly ad_landing: {
        readonly cookie: "mf_ab_ad_landing";
        readonly arms: readonly ["control", "contest_feed"];
    };
    readonly first_win_bonus: {
        readonly cookie: "mf_ab_first_win_bonus";
        readonly arms: readonly ["control", "offer"];
    };
    readonly home_spotlight: {
        readonly cookie: "mf_ab_home_spotlight";
        readonly arms: readonly ["standouts", "market"];
    };
    readonly app_install: {
        readonly cookie: "mf_ab_app_install";
        readonly arms: readonly ["control", "sheet", "pill"];
    };
    readonly app_install_first: {
        readonly cookie: "mf_ab_app_install_first";
        readonly arms: readonly ["control", "first"];
    };
    readonly leaderboard_cta: {
        readonly cookie: "mf_ab_leaderboard_cta";
        readonly arms: readonly ["control", "cta"];
    };
    readonly home_hero_cta: {
        readonly cookie: "mf_ab_home_hero_cta";
        readonly arms: readonly ["control", "cta"];
    };
    readonly signup_landing: {
        readonly cookie: "mf_ab_signup_landing";
        readonly arms: readonly ["control", "cta"];
    };
};
export type ExperimentArm = (typeof EXPERIMENT_DEFS)[ExperimentKey]['arms'][number];
export declare const EXPERIMENT_BROWSER_ID_RE: RegExp;
export type ExperimentExposureBody = {
    experiment: typeof TUTORIAL_EXPERIMENT;
    arm: TutorialArm;
    browser_id: string;
} | {
    experiment: typeof AD_LANDING_EXPERIMENT;
    arm: AdLandingArm;
    browser_id: string;
} | {
    experiment: typeof FIRST_WIN_BONUS_EXPERIMENT;
    arm: FirstWinBonusArm;
    browser_id: string;
} | {
    experiment: typeof HOME_SPOTLIGHT_EXPERIMENT;
    arm: HomeSpotlightArm;
    browser_id: string;
} | {
    experiment: typeof APP_INSTALL_EXPERIMENT;
    arm: AppInstallArm;
    browser_id: string;
} | {
    experiment: typeof APP_INSTALL_FIRST_EXPERIMENT;
    arm: AppInstallFirstArm;
    browser_id: string;
} | {
    experiment: typeof LEADERBOARD_CTA_EXPERIMENT;
    arm: LeaderboardCtaArm;
    browser_id: string;
} | {
    experiment: typeof HOME_HERO_CTA_EXPERIMENT;
    arm: HomeHeroCtaArm;
    browser_id: string;
} | {
    experiment: typeof SIGNUP_LANDING_EXPERIMENT;
    arm: SignupLandingArm;
    browser_id: string;
};
export type ExperimentClickBody = Extract<ExperimentExposureBody, {
    experiment: PageExperimentKey;
}>;
export interface ExperimentSplitsResponse {
    experiments: ExperimentSplitView[];
}
export interface ExperimentSplitView {
    key: ExperimentKey;
    arms: {
        arm: string;
        percent: number;
    }[];
}
export interface ExperimentRoutes {
    'POST /api/experiments/exposure': {
        body: ExperimentExposureBody;
        response: null;
    };
    'GET /api/experiments/splits': {
        response: ExperimentSplitsResponse;
    };
    'POST /api/experiments/click': {
        body: ExperimentClickBody;
        response: null;
    };
}
//# sourceMappingURL=experiments.d.ts.map