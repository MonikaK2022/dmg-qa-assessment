
import { test, expect, devices } from '@playwright/test';

test.use({
  ...devices['Desktop Chrome'],
  colorScheme: 'dark',
});

test.describe('New Scientist - Appearance and Consent', () => {

  test('Verify website loads in device dark mode',
    async ({ page }) => {

      await page.goto('https://www.newscientist.com/');

      await expect(page.locator('html'))
        .toHaveAttribute('data-theme', 'dark');

    });
});
