import { THEME } from '../constants/test-data';
import { expect, test } from '../fixtures/test.fixture';

test.describe('newscientist.com – dark mode & consent (desktop, UK, OS dark)', () => {
  test('defaults to OS dark mode, and a manual switch to light persists across reloads', async ({
    newScientistHomePage: home,
  }) => {
    await test.step('Load the homepage with the OS colour scheme emulated as dark', async () => {
      await home.open();
      const { devicePrefersDark } = await home.getAppearanceState();
      expect(devicePrefersDark, 'emulated OS colour scheme should be dark').toBe(true);
    });

    await test.step('<html data-theme="dark"> with no stored preference yet', async () => {
      await home.expectDataTheme(THEME.dark);
      await home.expectStoredPreference(null);
    });

    await test.step('Accept the consent modal and confirm it is removed from the DOM', async () => {
      await home.waitForConsentBanner();
      await home.consentBanner.accept();
      await home.consentBanner.expectRemovedFromDom();
      // Accepting consent must not have changed the appearance.
      await home.expectDataTheme(THEME.dark);
      await home.expectStoredPreference(null);
    });

    await test.step('Use the header appearance switch to force light mode', async () => {
      await home.appearanceSwitch.setScheme(THEME.light);
      await home.expectDataTheme(THEME.light);
      await home.expectStoredPreference(THEME.light);
    });

    await test.step('After refresh the stored light preference beats the OS dark setting', async () => {
      await home.reload();
      const { devicePrefersDark } = await home.getAppearanceState();
      expect(devicePrefersDark, 'device should still prefer dark').toBe(true);
      await home.expectDataTheme(THEME.light);
      await home.expectStoredPreference(THEME.light);
      await home.appearanceSwitch.expectScheme(THEME.light);
      await home.consentBanner.expectNotShown();
    });
  });
});
