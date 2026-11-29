import type { BrowserContext, Route } from '@playwright/test';
import {
  CMP_UI_ASSET_PATTERN,
  CMP_UI_MIRROR_HOST,
  GEO_LOOKUP_PATTERN,
} from '../constants/network';
import { UK_GEO } from '../constants/test-data';

/**
 * Makes the browser context look like a UK visitor to the dmg consent stack.
 *
 * - Geo-IP lookups are answered with a UK location so the TCF banner is shown
 *   wherever the runner actually is.
 * - The CMP UI bundle is fetched from its real host first and only falls back to
 *   the dmg CDN mirror if that host refuses the request (as Akamai does for some
 *   non-UK/datacenter IPs). Nothing about the site's own markup or analytics is
 *   altered.
 */
export async function emulateUkVisitor(context: BrowserContext): Promise<void> {
  if (!UK_GEO.enabled) return;

  await context.route(GEO_LOOKUP_PATTERN, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(UK_GEO.response),
    }),
  );

  await context.route(CMP_UI_ASSET_PATTERN, fetchWithMirrorFallback);
}

async function fetchWithMirrorFallback(route: Route): Promise<void> {
  const original = await route.fetch().catch(() => null);
  if (original?.ok()) {
    await route.fulfill({ response: original });
    return;
  }

  const mirrorUrl = new URL(route.request().url());
  mirrorUrl.hostname = CMP_UI_MIRROR_HOST;
  const mirrored = await route.fetch({ url: mirrorUrl.toString() });
  await route.fulfill({ response: mirrored });
}
