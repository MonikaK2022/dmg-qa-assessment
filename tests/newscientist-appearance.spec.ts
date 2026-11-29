
import { test, expect, devices } from '@playwright/test';

import { NewScientistPage } from '../pages/newscientist.page';
import { TEST_DATA } from '../constants/test-data';

test.use({
  ...devices['Desktop Chrome'],
  colorScheme: 'dark',
});

test.describe('New Scientist - Appearance and Consent', () => {

  test('User appearance preference overrides device dark mode and persists after refresh',
    async ({ page }) => {

      const newScientist = new NewScientistPage(page);
      const { dark, light } = TEST_DATA.newScientist.theme;

      await test.step('Navigate to New Scientist', async () => {

        await newScientist.navigate();

      });

      await test.step('Verify default device dark mode', async () => {

        expect(
          await newScientist.isDeviceDarkMode()
        ).toBe(true);

        await expect(newScientist.html)
          .toHaveAttribute('data-theme', dark);

        expect(
          await newScientist.getStoredPreference()
        ).toBeNull();

      });

      await test.step('Accept consent and verify modal removal', async () => {

        await newScientist.consent.accept();

      });

      await test.step('Switch appearance to light mode', async () => {

        await expect(newScientist.appearanceSwitch)
          .toBeVisible();

        await newScientist.toggleAppearance();

        await expect(newScientist.html)
          .toHaveAttribute('data-theme', light);

        await expect.poll(() =>
          newScientist.getStoredPreference()
        ).toBe(light);

      });

      await test.step('Verify appearance preference persists after refresh', async () => {

        await newScientist.refresh();

        await expect(newScientist.html)
          .toHaveAttribute('data-theme', light);

        expect(
          await newScientist.getStoredPreference()
        ).toBe(light);

        expect(
          await newScientist.isDeviceDarkMode()
        ).toBe(true);

        await expect(newScientist.consent.modal)
          .toHaveCount(0);

      });
    });
});
