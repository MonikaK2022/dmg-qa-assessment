import type { Page } from '@playwright/test';
import { TIMEOUTS, URLS } from '../constants/test-data';
import { BasePage } from './base.page';

export class InewsPoliticsPage extends BasePage {
  constructor(page: Page) {
    super(page, URLS.inewsPolitics);
  }

  async waitForConsentBanner(): Promise<void> {
    await this.consentBanner.waitUntilShown(TIMEOUTS.inewsConsentBanner);
  }
}
