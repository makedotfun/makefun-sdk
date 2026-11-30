// GENERATED from the make.fun API's experiments.ts: do not edit, every release regenerates it.
export const TUTORIAL_EXPERIMENT = 'tutorial';
export const AD_LANDING_EXPERIMENT = 'ad_landing';
export const FIRST_WIN_BONUS_EXPERIMENT = 'first_win_bonus';
export const HOME_SPOTLIGHT_EXPERIMENT = 'home_spotlight';
export const APP_INSTALL_EXPERIMENT = 'app_install';
export const APP_INSTALL_FIRST_EXPERIMENT = 'app_install_first';
export const LEADERBOARD_CTA_EXPERIMENT = 'leaderboard_cta';
export const HOME_HERO_CTA_EXPERIMENT = 'home_hero_cta';
export const SIGNUP_LANDING_EXPERIMENT = 'signup_landing';
export const TUTORIAL_ARMS = ['control', 'quick_tour'];
export const TUTORIAL_TOUR_ARMS = ['quick_tour'];
export const TUTORIAL_COOKIE = 'mf_ab_tutorial';
export const AD_LANDING_ARMS = ['control', 'contest_feed'];
export const AD_LANDING_COOKIE = 'mf_ab_ad_landing';
export const FIRST_WIN_BONUS_ARMS = ['control', 'offer'];
export const FIRST_WIN_BONUS_COOKIE = 'mf_ab_first_win_bonus';
export const HOME_SPOTLIGHT_ARMS = ['standouts', 'market'];
export const HOME_SPOTLIGHT_COOKIE = 'mf_ab_home_spotlight';
export const APP_INSTALL_ARMS = ['control', 'sheet', 'pill'];
export const APP_INSTALL_COOKIE = 'mf_ab_app_install';
export const APP_INSTALL_FIRST_ARMS = ['control', 'first'];
export const APP_INSTALL_FIRST_COOKIE = 'mf_ab_app_install_first';
export const LEADERBOARD_CTA_ARMS = ['control', 'cta'];
export const LEADERBOARD_CTA_COOKIE = 'mf_ab_leaderboard_cta';
export const HOME_HERO_CTA_ARMS = ['control', 'cta'];
export const HOME_HERO_CTA_COOKIE = 'mf_ab_home_hero_cta';
export const SIGNUP_LANDING_ARMS = ['control', 'cta'];
export const SIGNUP_LANDING_COOKIE = 'mf_ab_signup_landing';
export const PAGE_EXPERIMENTS = [LEADERBOARD_CTA_EXPERIMENT, HOME_HERO_CTA_EXPERIMENT, SIGNUP_LANDING_EXPERIMENT];
export const EXPERIMENT_DEFS = {
    [TUTORIAL_EXPERIMENT]: { cookie: TUTORIAL_COOKIE, arms: TUTORIAL_ARMS },
    [AD_LANDING_EXPERIMENT]: { cookie: AD_LANDING_COOKIE, arms: AD_LANDING_ARMS },
    [FIRST_WIN_BONUS_EXPERIMENT]: { cookie: FIRST_WIN_BONUS_COOKIE, arms: FIRST_WIN_BONUS_ARMS },
    [HOME_SPOTLIGHT_EXPERIMENT]: { cookie: HOME_SPOTLIGHT_COOKIE, arms: HOME_SPOTLIGHT_ARMS },
    [APP_INSTALL_EXPERIMENT]: { cookie: APP_INSTALL_COOKIE, arms: APP_INSTALL_ARMS },
    [APP_INSTALL_FIRST_EXPERIMENT]: { cookie: APP_INSTALL_FIRST_COOKIE, arms: APP_INSTALL_FIRST_ARMS },
    [LEADERBOARD_CTA_EXPERIMENT]: { cookie: LEADERBOARD_CTA_COOKIE, arms: LEADERBOARD_CTA_ARMS },
    [HOME_HERO_CTA_EXPERIMENT]: { cookie: HOME_HERO_CTA_COOKIE, arms: HOME_HERO_CTA_ARMS },
    [SIGNUP_LANDING_EXPERIMENT]: { cookie: SIGNUP_LANDING_COOKIE, arms: SIGNUP_LANDING_ARMS },
};
export const EXPERIMENT_BROWSER_ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
//# sourceMappingURL=experiments.js.map