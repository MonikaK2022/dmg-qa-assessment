import { expect, type Locator, type Page } from '@playwright/test';
import type { ColourScheme } from '../types/theme.types';

/**
 * New Scientist's light/dark toggle in the site header:
 * <input class="appearance-toggle" type="checkbox" role="switch">
 * Checked = dark, unchecked = light.
 */
export class AppearanceSwitch {
  readonly toggle: Locator;

  constructor(page: Page) {
    this.toggle = page.locator('header').getByRole('switch');
  }

  async setScheme(scheme: ColourScheme): Promise<void> {
    await expect(this.toggle).toBeVisible();
    if (scheme === 'light') {
      await this.toggle.uncheck();
    } else {
      await this.toggle.check();
    }
  }

  async expectScheme(scheme: ColourScheme): Promise<void> {
    if (scheme === 'dark') {
      await expect(this.toggle).toBeChecked();
    } else {
      await expect(this.toggle).not.toBeChecked();
    }
  }
}
