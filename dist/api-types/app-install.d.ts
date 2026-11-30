import type { AppInstallArm, AppInstallFirstArm } from './experiments.js';
export { APP_INSTALL_ARMS, APP_INSTALL_COOKIE, APP_INSTALL_EXPERIMENT, APP_INSTALL_FIRST_ARMS, APP_INSTALL_FIRST_COOKIE, APP_INSTALL_FIRST_EXPERIMENT, } from './experiments.js';
export type { AppInstallArm, AppInstallFirstArm } from './experiments.js';
export type AppInstallPromptArm = Exclude<AppInstallArm, 'control'> | Exclude<AppInstallFirstArm, 'control'> | 'tab';
export interface AppInstallShare {
    arm: AppInstallArm;
    percent: number;
}
export declare const APP_INSTALL_SHARES: readonly Readonly<AppInstallShare>[];
export declare const APP_INSTALL_SWITCH_DAY: '2026-11-26';
export type AppInstallRedrawArm = Exclude<AppInstallArm, 'control'>;
export declare function appInstallRedrawArmOf(browserId: string): AppInstallRedrawArm;
export interface AppInstallFirstShare {
    arm: AppInstallFirstArm;
    percent: number;
}
export declare const APP_INSTALL_FIRST_SHARES: readonly Readonly<AppInstallFirstShare>[];
export declare const APP_STORE_APP_ID: '6838118996';
export declare const APP_STORE_URL: "https://apps.apple.com/app/id6838118996";
export declare const GOOGLE_PLAY_URL: 'https://play.google.com/store/apps/details?id=fun.make.app';
export declare const APP_STORE_PROVIDER_TOKEN: string | null;
export type AppStoreKind = 'ios' | 'android';
export declare const APP_STORE_KINDS: readonly ["ios", "android"];
export declare function appStoreLinkOf(base: string, store: AppStoreKind, arm: AppInstallPromptArm): string;
export declare const APP_INSTALL_SETTING_KEY: 'app-install-test';
export interface AppInstallSetting {
    running: boolean;
    play_listed: boolean;
    first_running: boolean;
}
export declare const APP_INSTALL_SETTING_DEFAULTS: Readonly<AppInstallSetting>;
export declare const APP_INSTALL_FIRST_META: 'makefun-app-install-first';
export interface AppInstallView {
    running: boolean;
    arms: readonly Readonly<AppInstallShare>[];
    stores: {
        ios: string;
        android: string | null;
    };
}
export interface AppInstallClickBody {
    browser_id: string;
    arm: AppInstallPromptArm;
    store: AppStoreKind;
}
export type AppInstallRate = {
    n: number;
    rate: number;
    low: number;
    high: number;
} | null;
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
    first_vs_control: {
        diff: number;
        low: number;
        high: number;
    } | null;
    srm: {
        p: number;
        mismatch: boolean;
    } | null;
    daily: {
        day: string;
        arm: AppInstallFirstArm;
        exposed: number;
        clickers: number;
        tab_clickers: number;
    }[];
    first_exposure_at: string | null;
}
export interface AppInstallReadout {
    setting: AppInstallSetting;
    switch_day: string;
    arms: AppInstallArmRow[];
    sheet_vs_pill: {
        diff: number;
        low: number;
        high: number;
    } | null;
    vs_control: {
        arm: AppInstallRedrawArm;
        signups: {
            diff: number;
            low: number;
            high: number;
        } | null;
        entered: {
            diff: number;
            low: number;
            high: number;
        } | null;
    }[];
    srm: {
        p: number;
        mismatch: boolean;
    } | null;
    redrawn: number;
    daily: {
        day: string;
        arm: AppInstallArm;
        exposed: number;
        clickers: number;
        tab_clickers: number;
    }[];
    first_exposure_at: string | null;
    first: AppInstallFirstReadout;
}
export interface AppInstallRoutes {
    'GET /api/app-install': {
        response: AppInstallView;
    };
    'POST /api/app-install/click': {
        body: AppInstallClickBody;
        response: null;
    };
}
export interface AdminAppInstallRoutes {
    'GET /api/admin/experiments/app-install': {
        response: AppInstallReadout;
    };
    'POST /api/admin/experiments/app-install': {
        body: Partial<AppInstallSetting>;
        response: AppInstallReadout;
    };
}
//# sourceMappingURL=app-install.d.ts.map