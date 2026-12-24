import { Locator, Page, expect } from '@playwright/test';
import { DashboardBasePage } from './DashboardBasePage';

/**
 * Single-form settings pages (general settings, engine settings, profile).
 * READ ONLY: the save button is exposed for visibility checks only — never click it.
 */
export class SettingsPage extends DashboardBasePage {
  constructor(page: Page, readonly path: string, readonly title: string) {
    super(page);
  }

  async goto() {
    const res = await this.visit(this.path);
    await this.expectHeading(this.title);
    return res;
  }

  saveButton(): Locator {
    return this.main.getByRole('button', { name: /^(حفظ|حفظ التغييرات)$/ }).last();
  }

  sectionHeading(name: string): Locator {
    return this.main.getByRole('heading', { name, exact: true });
  }

  async expectFields(labels: string[]) {
    for (const l of labels) await expect(this.field(l), `field "${l}"`).toBeVisible();
  }
}
