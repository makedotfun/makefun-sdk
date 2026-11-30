// GENERATED from the make.fun API's site-banner-public.ts: do not edit, every release regenerates it.
export const SITE_BANNER_TEXT_MAX = 140;
export const SITE_BANNER_URL_MAX = 500;

export const SITE_BANNER_BOOT_ID = 'site-banner-data';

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
  'GET /api/site-banner': { response: SiteBannerBoot };
}
