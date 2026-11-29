import type { BrowserContext, Request } from '@playwright/test';
import {
  GA4_COLLECT_PATH,
  GA4_HOST_PATTERN,
  GA4_MEASUREMENT_ID_PATTERN,
} from '../constants/network';
import type { Ga4Hit, Ga4HitPredicate } from '../types/analytics.types';

/** True when the request is a GA4 /g/collect hit, on any GA4 host. */
export function isGa4CollectRequest(request: Request): boolean {
  let url: URL;
  try {
    url = new URL(request.url());
  } catch {
    return false;
  }
  return (
    GA4_HOST_PATTERN.test(url.hostname) &&
    url.pathname === GA4_COLLECT_PATH &&
    GA4_MEASUREMENT_ID_PATTERN.test(url.searchParams.get('tid') ?? '')
  );
}

/**
 * Decodes one /g/collect request into one Ga4Hit per event.
 * Shared params come from the query string; batched events come from the body.
 */
export function parseGa4Request(request: Request, startIndex: number): Ga4Hit[] {
  const url = new URL(request.url());
  const shared = Object.fromEntries(url.searchParams);
  const bodyLines = (request.postData() ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const eventParamSets: Record<string, string>[] = bodyLines.length
    ? bodyLines.map((line) => ({ ...shared, ...Object.fromEntries(new URLSearchParams(line)) }))
    : [shared];

  const timestamp = Date.now();
  return eventParamSets.map((params, offset) => ({
    index: startIndex + offset,
    host: url.hostname,
    measurementId: params.tid ?? '',
    eventName: params.en ?? '',
    gcs: params.gcs,
    npa: params.npa,
    documentLocation: params.dl,
    params,
    timestamp,
  }));
}

interface PendingWait {
  predicate: Ga4HitPredicate;
  fromIndex: number;
  resolve: (hit: Ga4Hit) => void;
}

/**
 * Records every GA4 hit sent from a browser context, in order.
 *
 * Attach it before navigation so nothing is missed. Use `cursor()` to mark a
 * point in time (e.g. just before clicking Accept) and `waitForNextHit()` to get
 * the very first hit after that point, which is what "the next analytics hit"
 * means in the acceptance criteria.
 */
export class Ga4Recorder {
  private readonly hits: Ga4Hit[] = [];
  private readonly pending: PendingWait[] = [];
  private readonly onRequest = (request: Request) => this.handle(request);

  constructor(private readonly context: BrowserContext) {}

  start(): this {
    this.context.on('request', this.onRequest);
    return this;
  }

  stop(): void {
    this.context.off('request', this.onRequest);
  }

  /** Snapshot of all hits captured so far. */
  all(): readonly Ga4Hit[] {
    return [...this.hits];
  }

  /** Index the next captured hit will get. */
  cursor(): number {
    return this.hits.length;
  }

  /** Resolves with the first hit at or after `fromIndex` that matches `predicate`. */
  waitForHit(
    predicate: Ga4HitPredicate,
    { fromIndex = 0, timeout }: { fromIndex?: number; timeout: number },
  ): Promise<Ga4Hit> {
    const existing = this.hits.slice(fromIndex).find(predicate);
    if (existing) return Promise.resolve(existing);

    return new Promise<Ga4Hit>((resolve, reject) => {
      const entry: PendingWait = {
        predicate,
        fromIndex,
        resolve: (hit) => {
          clearTimeout(timer);
          resolve(hit);
        },
      };
      const timer = setTimeout(() => {
        this.pending.splice(this.pending.indexOf(entry), 1);
        reject(
          new Error(
            `Timed out after ${timeout}ms waiting for a matching GA4 hit from index ${fromIndex}.\n` +
              `Captured hits:\n${this.describe()}`,
          ),
        );
      }, timeout);
      this.pending.push(entry);
    });
  }

  /** Resolves with the first GA4 hit (of any event) sent at or after `fromIndex`. */
  waitForNextHit(fromIndex: number, timeout: number): Promise<Ga4Hit> {
    return this.waitForHit(() => true, { fromIndex, timeout });
  }

  /** Human-readable dump used in failure messages and test attachments. */
  describe(): string {
    if (!this.hits.length) return '  (none)';
    return this.hits
      .map((h) => `  #${h.index} ${h.host} en=${h.eventName} gcs=${h.gcs} npa=${h.npa ?? '(absent)'}`)
      .join('\n');
  }

  private handle(request: Request): void {
    if (!isGa4CollectRequest(request)) return;
    const newHits = parseGa4Request(request, this.hits.length);
    this.hits.push(...newHits);

    for (const hit of newHits) {
      for (const wait of [...this.pending]) {
        if (hit.index >= wait.fromIndex && wait.predicate(hit)) {
          this.pending.splice(this.pending.indexOf(wait), 1);
          wait.resolve(hit);
        }
      }
    }
  }
}
