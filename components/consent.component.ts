import { expect, type Locator } from '@playwright/test';

export class ConsentComponent {

  constructor(
    readonly modal: Locator,
    readonly acceptButton: Locator
  ) {}

  async accept(): Promise<void> {
    await expect(this.modal).toBeVisible();
    await expect(this.acceptButton).toBeVisible();

    await this.acceptButton.click();

    await expect(this.modal).toHaveCount(0);
  }
}