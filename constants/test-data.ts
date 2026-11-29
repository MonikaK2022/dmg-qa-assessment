/**
 * Static test data and expectations shared across suites.
 * Anything a reviewer might need to tweak when a site changes lives here.
 */

export const URLS = {
  inewsPolitics: 'https://inews.co.uk/category/news/politics',
  newScientistHome: 'https://www.newscientist.com/',
} as const;

export const INEWS_EXPECTED = {
  pageViewEvent: 'page_view',
  subChannelParam: 'ep.sub_channel_1',
  subChannel: 'news/politics',
} as const;

export const LOCALE = 'en-GB';
export const TIMEZONE = 'Europe/London';

/** GA4 Consent Mode values (gcs = G1<ad_storage><analytics_storage>). */
export const GA4_CONSENT = {
  /** ad_storage denied, analytics_storage granted – default before a choice is made. */
  beforeChoice: { gcs: 'G101', npa: '1' },
  /** Both granted after the user accepts. npa is '0' or omitted entirely. */
  afterAccept: { gcs: 'G111', npa: '0' },
} as const;


export const THEME = {
  storageKey: 'colourSchemeAppearance',
  dark: 'dark',
  light: 'light',
} as const;

export const TIMEOUTS = {
  /** GA4 hits are normally sent within a few seconds of the trigger. */
  ga4Hit: 20_000,
  /** inews renders the CMP shortly after load. */
  inewsConsentBanner: 30_000,
  /** New Scientist lazy-loads its ads/CMP stack after first interaction; it can take ~40s. */
  newScientistConsentBanner: 75_000,
} as const;

/**
 * The dmg media CMP decides whether to show the TCF banner from a geo-IP
 * lookup. We pin it to the UK so the suites behave like a UK visitor no
 * matter where the runner egresses from (GitHub runners are in the US).
 * Set UK_GEO_MOCK=false when running from a genuine UK network.
 */
export const UK_GEO = {
  enabled: process.env.UK_GEO_MOCK !== 'false',
  response: {
    Country: 'GB',
    REGION_CODE: 'ENG',
    CITY: 'LONDON',
    INEU: true,
    INUS: false,
  },
} as const;