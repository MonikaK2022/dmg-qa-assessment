
import { test, expect, devices } from '@playwright/test';

test.use({
  ...devices['Pixel 7'],
});

test.describe('iNews - Analytics and Consent', () => {

  test('Verify Politics page loads on mobile Chrome',
    async ({ page }) => {

      await page.goto(
        'https://inews.co.uk/category/news/politics'
      );

      await expect(page).toHaveURL(/news\/politics/);

    });
});
