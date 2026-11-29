import { GA4_CONSENT, INEWS_EXPECTED, TIMEOUTS } from '../constants/test-data';
import { expect, test } from '../fixtures/test.fixture';

test.describe('inews.co.uk – GA4 analytics & consent (mobile, UK)', () => {
  test('page_view fires with denied-ads consent, and the very next hit reflects Accept', async ({
    inewsPoliticsPage,
    ga4,
  }) => {
    await test.step('Land on Politics as a UK mobile visitor', async () => {
      await inewsPoliticsPage.open();
    });

    await test.step('GA4 page_view is tagged news/politics with gcs=G101, npa=1', async () => {
      const pageView = await ga4.waitForHit((hit) => hit.eventName === INEWS_EXPECTED.pageViewEvent, {
        timeout: TIMEOUTS.ga4Hit,
      });

      expect.soft(pageView.params[INEWS_EXPECTED.subChannelParam], 'sub-channel').toBe(INEWS_EXPECTED.subChannel);
      expect.soft(pageView.gcs, 'gcs before consent').toBe(GA4_CONSENT.beforeChoice.gcs);
      expect.soft(pageView.npa, 'npa before consent').toBe(GA4_CONSENT.beforeChoice.npa);
    });

    await test.step('Consent banner is shown (no choice made yet)', async () => {
      await inewsPoliticsPage.waitForConsentBanner();
    });

    // Mark the position *before* clicking: the post-consent hit is sent within
    // milliseconds of the click, often before the banner has left the DOM.
    const cursorBeforeAccept = ga4.cursor();

    await test.step('Accept consent and confirm the banner is removed from the DOM', async () => {
      await inewsPoliticsPage.consentBanner.accept();
      await inewsPoliticsPage.consentBanner.expectRemovedFromDom();
    });

    await test.step('The very next GA4 hit carries gcs=G111 and npa=0 (or absent)', async () => {
      const nextHit = await ga4.waitForNextHit(cursorBeforeAccept, TIMEOUTS.ga4Hit);

      expect.soft(nextHit.gcs, `gcs on next hit (en=${nextHit.eventName}, host=${nextHit.host})`).toBe(
        GA4_CONSENT.afterAccept.gcs,
      );
      expect.soft([GA4_CONSENT.afterAccept.npa, undefined], 'npa on next hit').toContain(nextHit.npa);
    });
  });
});
