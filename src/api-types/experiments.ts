// GENERATED from the make.fun API's experiments.ts: do not edit, every release regenerates it.
export const TUTORIAL_EXPERIMENT = 'tutorial' as const;
export const AD_LANDING_EXPERIMENT = 'ad_landing' as const;
export const FIRST_WIN_BONUS_EXPERIMENT = 'first_win_bonus' as const;
export const HOME_SPOTLIGHT_EXPERIMENT = 'home_spotlight' as const;
export const APP_INSTALL_EXPERIMENT = 'app_install' as const;
export const APP_INSTALL_FIRST_EXPERIMENT = 'app_install_first' as const;
export const LEADERBOARD_CTA_EXPERIMENT = 'leaderboard_cta' as const;
export const HOME_HERO_CTA_EXPERIMENT = 'home_hero_cta' as const;
export const SIGNUP_LANDING_EXPERIMENT = 'signup_landing' as const;
export type ExperimentKey =
  | typeof TUTORIAL_EXPERIMENT
  | typeof AD_LANDING_EXPERIMENT
  | typeof FIRST_WIN_BONUS_EXPERIMENT
  | typeof HOME_SPOTLIGHT_EXPERIMENT
  | typeof APP_INSTALL_EXPERIMENT
  | typeof APP_INSTALL_FIRST_EXPERIMENT
  | typeof LEADERBOARD_CTA_EXPERIMENT
  | typeof HOME_HERO_CTA_EXPERIMENT
  | typeof SIGNUP_LANDING_EXPERIMENT;

export const TUTORIAL_ARMS = ['control', 'quick_tour'] as const;
export type TutorialArm = (typeof TUTORIAL_ARMS)[number];
export const TUTORIAL_TOUR_ARMS = ['quick_tour'] as const;
export type TutorialTourArm = (typeof TUTORIAL_TOUR_ARMS)[number];

export const TUTORIAL_COOKIE = 'mf_ab_tutorial' as const;

export const AD_LANDING_ARMS = ['control', 'contest_feed'] as const;
export type AdLandingArm = (typeof AD_LANDING_ARMS)[number];

export const AD_LANDING_COOKIE = 'mf_ab_ad_landing' as const;

export const FIRST_WIN_BONUS_ARMS = ['control', 'offer'] as const;
export type FirstWinBonusArm = (typeof FIRST_WIN_BONUS_ARMS)[number];

export const FIRST_WIN_BONUS_COOKIE = 'mf_ab_first_win_bonus' as const;

export const HOME_SPOTLIGHT_ARMS = ['standouts', 'market'] as const;
export type HomeSpotlightArm = (typeof HOME_SPOTLIGHT_ARMS)[number];

export const HOME_SPOTLIGHT_COOKIE = 'mf_ab_home_spotlight' as const;

export const APP_INSTALL_ARMS = ['control', 'sheet', 'pill'] as const;
export type AppInstallArm = (typeof APP_INSTALL_ARMS)[number];

export const APP_INSTALL_COOKIE = 'mf_ab_app_install' as const;

export const APP_INSTALL_FIRST_ARMS = ['control', 'first'] as const;
export type AppInstallFirstArm = (typeof APP_INSTALL_FIRST_ARMS)[number];

export const APP_INSTALL_FIRST_COOKIE = 'mf_ab_app_install_first' as const;

export const LEADERBOARD_CTA_ARMS = ['control', 'cta'] as const;
export type LeaderboardCtaArm = (typeof LEADERBOARD_CTA_ARMS)[number];

export const LEADERBOARD_CTA_COOKIE = 'mf_ab_leaderboard_cta' as const;

export const HOME_HERO_CTA_ARMS = ['control', 'cta'] as const;
export type HomeHeroCtaArm = (typeof HOME_HERO_CTA_ARMS)[number];

export const HOME_HERO_CTA_COOKIE = 'mf_ab_home_hero_cta' as const;

export const SIGNUP_LANDING_ARMS = ['control', 'cta'] as const;
export type SignupLandingArm = (typeof SIGNUP_LANDING_ARMS)[number];

export const SIGNUP_LANDING_COOKIE = 'mf_ab_signup_landing' as const;

export const PAGE_EXPERIMENTS = [LEADERBOARD_CTA_EXPERIMENT, HOME_HERO_CTA_EXPERIMENT, SIGNUP_LANDING_EXPERIMENT] as const;
export type PageExperimentKey = (typeof PAGE_EXPERIMENTS)[number];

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
} as const;

export type ExperimentArm = (typeof EXPERIMENT_DEFS)[ExperimentKey]['arms'][number];

export const EXPERIMENT_BROWSER_ID_RE = /^[A-Za-z0-9_-]{16,64}$/;

export type ExperimentExposureBody =
  | {
      experiment: typeof TUTORIAL_EXPERIMENT;
      arm: TutorialArm;
      browser_id: string;
    }
  | {
      experiment: typeof AD_LANDING_EXPERIMENT;
      arm: AdLandingArm;
      browser_id: string;
    }
  | {
      experiment: typeof FIRST_WIN_BONUS_EXPERIMENT;
      arm: FirstWinBonusArm;
      browser_id: string;
    }
  | {
      experiment: typeof HOME_SPOTLIGHT_EXPERIMENT;
      arm: HomeSpotlightArm;
      browser_id: string;
    }
  | {
      experiment: typeof APP_INSTALL_EXPERIMENT;
      arm: AppInstallArm;
      browser_id: string;
    }
  | {
      experiment: typeof APP_INSTALL_FIRST_EXPERIMENT;
      arm: AppInstallFirstArm;
      browser_id: string;
    }
  | {
      experiment: typeof LEADERBOARD_CTA_EXPERIMENT;
      arm: LeaderboardCtaArm;
      browser_id: string;
    }
  | {
      experiment: typeof HOME_HERO_CTA_EXPERIMENT;
      arm: HomeHeroCtaArm;
      browser_id: string;
    }
  | {
      experiment: typeof SIGNUP_LANDING_EXPERIMENT;
      arm: SignupLandingArm;
      browser_id: string;
    };

export type ExperimentClickBody = Extract<ExperimentExposureBody, { experiment: PageExperimentKey }>;

export interface ExperimentSplitsResponse {
  experiments: ExperimentSplitView[];
}

export interface ExperimentSplitView {
  key: ExperimentKey;
  arms: { arm: string; percent: number }[];
}

export interface ExperimentRoutes {
  'POST /api/experiments/exposure': { body: ExperimentExposureBody; response: null };
  'GET /api/experiments/splits': { response: ExperimentSplitsResponse };
  'POST /api/experiments/click': { body: ExperimentClickBody; response: null };
}
