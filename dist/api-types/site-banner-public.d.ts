export declare const SITE_BANNER_TEXT_MAX = 140;
export declare const SITE_BANNER_URL_MAX = 500;
export declare const SITE_BANNER_BOOT_ID = "site-banner-data";
export interface SiteBanner {
    id: string;
    text: string;
    url: string;
    created_at: string;
}
export interface SiteBannerBoot {
    banner: SiteBanner | null;
}
export interface SiteBannerRoutes {
    'GET /api/site-banner': {
        response: SiteBannerBoot;
    };
}
//# sourceMappingURL=site-banner-public.d.ts.map