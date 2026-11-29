
import type { Page, Locator } from '@playwright/test';

import { ConsentComponent } from '../components/consent.component';
import { TEST_DATA } from '../constants/test-data';

export class NewScientistPage {

  readonly html: Locator;
  readonly appearanceSwitch: Locator;
  readonly consent: ConsentComponent;

  constructor(private readonly page: Page) {

    this.html = page.locator('html');

    this.appearanceSwitch = page
      .locator('#header')
      .getByRole('switch');

    // UK consent banner
    const ukConsentModal = page
      .locator('[data-project="mol-fe-cmp"]')
      .locator('div[class*="container_"]');

    // Alternative CCPA consent banner observed in CI
    const ccpaConsentModal = page.locator(
      'form.mol-ads-cmp--banner'
    );

    // Support both consent variants
    const consentModal = ukConsentModal.or(ccpaConsentModal);

    const acceptButton = consentModal.getByRole('button', {
      name: /^(Accept|Got it)$/,
    });

    this.consent = new ConsentComponent(
      consentModal,
      acceptButton
    );
  }

  async navigate(): Promise<void> {
    await this.page.goto(TEST_DATA.newScientist.url);
  }

  async toggleAppearance(): Promise<void> {
    await this.appearanceSwitch.click();
  }

  async getStoredPreference(): Promise<string | null> {
    return this.page.evaluate(
      key => localStorage.getItem(key),
      TEST_DATA.newScientist.storageKey
    );
  }

  async isDeviceDarkMode(): Promise<boolean> {
    return this.page.evaluate(() =>
      window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches
    );
  }

  async refresh(): Promise<void> {
    await this.page.reload();
  }
}
