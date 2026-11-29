/**
 * A single GA4 event decoded from a /g/collect request.
 *
 * gtag.js sends shared parameters in the query string and may batch several
 * events in the POST body (one URL-encoded event per line). Each event is
 * flattened into its own Ga4Hit with the shared params merged in.
 */
export interface Ga4Hit {
  /** Order the hit was observed in (0-based, across the whole test). */
  index: number;
  /** Host the request was sent to, e.g. region1.google-analytics.com. */
  host: string;
  /** Measurement ID (tid), e.g. G-XXXXXXX. */
  measurementId: string;
  /** Event name (en), e.g. page_view. */
  eventName: string;
  /** Consent Mode state, e.g. G101 / G111. */
  gcs: string | undefined;
  /** Non-personalised ads flag: '1', '0' or undefined when omitted. */
  npa: string | undefined;
  /** Document location (dl). */
  documentLocation: string | undefined;
  /** All decoded params for ad-hoc assertions (ep.*, up.*, etc.). */
  params: Record<string, string>;
  /** Epoch millis when the request was observed. */
  timestamp: number;
}

export type Ga4HitPredicate = (hit: Ga4Hit) => boolean;
