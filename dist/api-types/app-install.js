export { APP_INSTALL_ARMS, APP_INSTALL_COOKIE, APP_INSTALL_EXPERIMENT, APP_INSTALL_FIRST_ARMS, APP_INSTALL_FIRST_COOKIE, APP_INSTALL_FIRST_EXPERIMENT, } from './experiments.js';
export const APP_INSTALL_SHARES = Object.freeze([
    Object.freeze({ arm: 'control', percent: 0 }),
    Object.freeze({ arm: 'sheet', percent: 50 }),
    Object.freeze({ arm: 'pill', percent: 50 }),
]);
export const APP_INSTALL_SWITCH_DAY = '2026-11-26';
export function appInstallRedrawArmOf(browserId) {
    let h = 0x811c9dc5;
    for (let i = 0; i < browserId.length; i++) {
        h ^= browserId.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 31 === 0 ? 'sheet' : 'pill';
}
export const APP_INSTALL_FIRST_SHARES = Object.freeze([
    Object.freeze({ arm: 'control', percent: 50 }),
    Object.freeze({ arm: 'first', percent: 50 }),
]);
export const APP_STORE_APP_ID = '6838118996';
export const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_APP_ID}`;
export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=fun.make.app';
export const APP_STORE_PROVIDER_TOKEN = '129458730';
export const APP_STORE_KINDS = ['ios', 'android'];
export function appStoreLinkOf(base, store, arm) {
    const url = new URL(base);
    if (store === 'ios') {
        if (APP_STORE_PROVIDER_TOKEN !== null)
            url.searchParams.set('pt', APP_STORE_PROVIDER_TOKEN);
        url.searchParams.set('ct', `web_${arm}`);
        url.searchParams.set('mt', '8');
    }
    else {
        const referrer = new URLSearchParams({ utm_source: 'make.fun', utm_medium: 'web', utm_campaign: `app_install_${arm}` });
        url.searchParams.set('referrer', referrer.toString());
    }
    return url.toString();
}
export const APP_INSTALL_SETTING_KEY = 'app-install-test';
export const APP_INSTALL_SETTING_DEFAULTS = Object.freeze({
    running: true,
    play_listed: false,
    first_running: true,
});
export const APP_INSTALL_FIRST_META = 'makefun-app-install-first';
//# sourceMappingURL=app-install.js.map