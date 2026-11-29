import type { Page } from '@playwright/test';
import { ConsentBanner } from '../components/consent.component';

export abstract class BasePage {
  readonly consentBanner: ConsentBanner;

  protected constructor(
    readonly page: Page,
    protected readonly url: string,
  ) {
    this.consentBanner = new ConsentBanner(page);
  }

  async open(): Promise<void> {
    // 'domcontentloaded' rather than 'load': ad/analytics tags keep the load
    // event pending for a long time on news sites and are irrelevant here.
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded' });
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }
}
