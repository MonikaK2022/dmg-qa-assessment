import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The dmg media TCF consent banner/modal (mol-fe-cmp).
 * inews.co.uk and newscientist.com both render it into
 * <div data-project="mol-fe-cmp">, which is removed from the DOM on a choice.
 */
export class ConsentBanner {
  readonly root: Locator;
  readonly acceptButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('[data-project="mol-fe-cmp"]');
    this.acceptButton = this.root.getByRole('button', { name: 'Accept', exact: true });
  }

  async waitUntilShown(timeout: number): Promise<void> {
    await expect(this.acceptButton, 'consent banner should be offered to a UK visitor').toBeVisible({
      timeout,
    });
  }

  async accept(): Promise<void> {
    await this.acceptButton.click();
  }

  async expectRemovedFromDom(): Promise<void> {
    await expect(this.root, 'consent banner should be removed from the DOM').toHaveCount(0);
  }

  async expectNotShown(): Promise<void> {
    await expect(this.root).toHaveCount(0);
  }
}
