/**
 * Network patterns used for request matching and routing.
 */

/**
 * GA4 can route through www.google-analytics.com, regional subdomains such as
 * region1.google-analytics.com, or analytics.google.com (inews switches to the
 * latter once consent is granted). Never hard-code a single host.
 */
export const GA4_HOST_PATTERN = /(^|\.)google-analytics\.com$|(^|\.)analytics\.google\.com$/;

/** GA4 Measurement Protocol (gtag.js) collect endpoint. */
export const GA4_COLLECT_PATH = '/g/collect';

/** GA4 measurement IDs start with "G-" (UA-/AW- tags share endpoints but are not GA4). */
export const GA4_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/;

/** Geo-IP lookups the dmg CMP / ads stack uses to decide the consent regime. */
export const GEO_LOOKUP_PATTERN = /\/locationjson\d*\.html(\?.*)?$/;

/**
 * The CMP banner UI bundle is served from www.dailymail.(com|co.uk), which
 * Akamai blocks for some non-UK / datacenter IP ranges. scripts.dailymail.co.uk
 * serves byte-identical files, so we only fall back to it when the primary
 * host refuses the request.
 */
export const CMP_UI_ASSET_PATTERN = /^https:\/\/www\.dailymail\.(com|co\.uk)\/static\/mol-fe\//;
export const CMP_UI_MIRROR_HOST = 'scripts.dailymail.co.uk';
