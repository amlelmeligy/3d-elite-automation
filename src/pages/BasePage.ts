import { Page, Locator, expect } from '@playwright/test';

/** Shared helpers for every page object. */
export abstract class BasePage {
  constructor(readonly page: Page) {}

  /** Navigates and waits until the page is idle (Nuxt hydration / Livewire boot). */
  async open(path: string) {
    await this.page.goto(path, { waitUntil: 'networkidle' });
  }

  /** Main page heading (h1). */
  heading(name?: string | RegExp): Locator {
    return name ? this.page.getByRole('heading', { level: 1, name }) : this.page.getByRole('heading', { level: 1 }).first();
  }

  async expectHeading(name: string | RegExp) {
    await expect(this.heading(name)).toBeVisible();
  }

  /** Types into a (possibly masked) input character by character. */
  async typeSlowly(locator: Locator, value: string) {
    await locator.click();
    await locator.fill('');
    await locator.pressSequentially(value, { delay: 20 });
  }
}
