import { expect, type Page } from '@playwright/test';
import { AppearanceSwitch } from '../components/appearance-switch.component';
import { THEME, TIMEOUTS, URLS } from '../constants/test-data';
import type { AppearanceState, ColourScheme } from '../types/theme.types';

import { BasePage } from './base.page';

export class NewScientistHomePage extends BasePage {
  readonly appearanceSwitch: AppearanceSwitch;

  constructor(page: Page) {
    super(page, URLS.newScientistHome);
    this.appearanceSwitch = new AppearanceSwitch(page);
  }

  /**
   * New Scientist defers its ads/CMP stack until the first user interaction,
   * so a real visitor sees the consent modal only after moving or scrolling.
   * We nudge the page the same way, then wait for the modal.
   */
  async waitForConsentBanner(): Promise<void> {
    await this.page.mouse.move(200, 200);
    await this.page.mouse.wheel(0, 200);
    await this.consentBanner.waitUntilShown(TIMEOUTS.newScientistConsentBanner);
  }

  async getAppearanceState(): Promise<AppearanceState> {
    return this.page.evaluate((storageKey) => ({
      dataTheme: document.documentElement.getAttribute('data-theme'),
      storedPreference: window.localStorage.getItem(storageKey),
      devicePrefersDark: window.matchMedia('(prefers-color-scheme: dark)').matches,
    }), THEME.storageKey);
  }

  async expectDataTheme(scheme: ColourScheme): Promise<void> {
    await expect(this.page.locator('html')).toHaveAttribute('data-theme', scheme);
  }

  async expectStoredPreference(expected: string | null): Promise<void> {
    await expect
      .poll(async () => (await this.getAppearanceState()).storedPreference, {
        message: `localStorage.${THEME.storageKey}`,
      })
      .toBe(expected);
  }
}
