// GENERATED from the make.fun API's app-install.ts: do not edit, every release regenerates it.
import type { AppInstallArm, AppInstallFirstArm } from './experiments.ts';

export {
  APP_INSTALL_ARMS,
  APP_INSTALL_COOKIE,
  APP_INSTALL_EXPERIMENT,
  APP_INSTALL_FIRST_ARMS,
  APP_INSTALL_FIRST_COOKIE,
  APP_INSTALL_FIRST_EXPERIMENT,
} from './experiments.ts';
export type { AppInstallArm, AppInstallFirstArm } from './experiments.ts';

export type AppInstallPromptArm = Exclude<AppInstallArm, 'control'> | Exclude<AppInstallFirstArm, 'control'> | 'tab';

export interface AppInstallShare {
  arm: AppInstallArm;
  percent: number;
}

export const APP_INSTALL_SHARES: readonly Readonly<AppInstallShare>[] = Object.freeze([
  Object.freeze({ arm: 'control', percent: 0 }),
  Object.freeze({ arm: 'sheet', percent: 50 }),
  Object.freeze({ arm: 'pill', percent: 50 }),
]);

export const APP_INSTALL_SWITCH_DAY = '2026-11-26' as const;

export type AppInstallRedrawArm = Exclude<AppInstallArm, 'control'>;

export function appInstallRedrawArmOf(browserId: string): AppInstallRedrawArm {
  let h = 0x811c9dc5;
  for (let i = 0; i < browserId.length; i++) {
    h ^= browserId.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 31 === 0 ? 'sheet' : 'pill';
}

export interface AppInstallFirstShare {
  arm: AppInstallFirstArm;
  percent: number;
}

export const APP_INSTALL_FIRST_SHARES: readonly Readonly<AppInstallFirstShare>[] = Object.freeze([
  Object.freeze({ arm: 'control', percent: 50 }),
  Object.freeze({ arm: 'first', percent: 50 }),
]);

export const APP_STORE_APP_ID = '6838118996' as const;

export const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_APP_ID}` as const;

export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=fun.make.app' as const;

export const APP_STORE_PROVIDER_TOKEN: string | null = '129458730';

export type AppStoreKind = 'ios' | 'android';

export const APP_STORE_KINDS = ['ios', 'android'] as const satisfies readonly AppStoreKind[];

export function appStoreLinkOf(base: string, store: AppStoreKind, arm: AppInstallPromptArm): string {
  const url = new URL(base);
  if (store === 'ios') {
    if (APP_STORE_PROVIDER_TOKEN !== null) url.searchParams.set('pt', APP_STORE_PROVIDER_TOKEN);
    url.searchParams.set('ct', `web_${arm}`);
    url.searchParams.set('mt', '8');
  } else {
    const referrer = new URLSearchParams({ utm_source: 'make.fun', utm_medium: 'web', utm_campaign: `app_install_${arm}` });
    url.searchParams.set('referrer', referrer.toString());
  }
  return url.toString();
}

export const APP_INSTALL_SETTING_KEY = 'app-install-test' as const;

export interface AppInstallSetting {
  running: boolean;
  play_listed: boolean;
  first_running: boolean;
}

export const APP_INSTALL_SETTING_DEFAULTS: Readonly<AppInstallSetting> = Object.freeze({
  running: true,
  play_listed: false,
  first_running: true,
});

export const APP_INSTALL_FIRST_META = 'makefun-app-install-first' as const;

export interface AppInstallView {
  running: boolean;
  arms: readonly Readonly<AppInstallShare>[];
  stores: { ios: string; android: string | null };
}

export interface AppInstallClickBody {
  browser_id: string;
  arm: AppInstallPromptArm;
  store: AppStoreKind;
}

export type AppInstallRate = { n: number; rate: number; low: number; high: number } | null;

export interface AppInstallArmRow {
  arm: AppInstallArm;
  percent: number;
  exposed: number;
  clickers: number;
  click_rate: AppInstallRate;
  tab_clickers: number;
  tab_click_rate: AppInstallRate;
  signups: number;
  signup_rate: AppInstallRate;
  entered: number;
  entered_rate: AppInstallRate;
}

export interface AppInstallFirstArmRow {
  arm: AppInstallFirstArm;
  percent: number;
  exposed: number;
  clickers: number;
  click_rate: AppInstallRate;
  tab_clickers: number;
  tab_click_rate: AppInstallRate;
  signups: number;
  signup_rate: AppInstallRate;
  entered: number;
  entered_rate: AppInstallRate;
}

export interface AppInstallFirstReadout {
  arms: AppInstallFirstArmRow[];
  first_vs_control: { diff: number; low: number; high: number } | null;
  srm: { p: number; mismatch: boolean } | null;
  daily: { day: string; arm: AppInstallFirstArm; exposed: number; clickers: number; tab_clickers: number }[];
  first_exposure_at: string | null;
}

export interface AppInstallReadout {
  setting: AppInstallSetting;
  switch_day: string;
  arms: AppInstallArmRow[];
  sheet_vs_pill: { diff: number; low: number; high: number } | null;
  vs_control: { arm: AppInstallRedrawArm; signups: { diff: number; low: number; high: number } | null; entered: { diff: number; low: number; high: number } | null }[];
  srm: { p: number; mismatch: boolean } | null;
  redrawn: number;
  daily: { day: string; arm: AppInstallArm; exposed: number; clickers: number; tab_clickers: number }[];
  first_exposure_at: string | null;
  first: AppInstallFirstReadout;
}

export interface AppInstallRoutes {
  'GET /api/app-install': { response: AppInstallView };
  'POST /api/app-install/click': { body: AppInstallClickBody; response: null };
}

export interface AdminAppInstallRoutes {
  'GET /api/admin/experiments/app-install': { response: AppInstallReadout };
  'POST /api/admin/experiments/app-install': { body: Partial<AppInstallSetting>; response: AppInstallReadout };
}
