import { Locator, Page, expect } from '@playwright/test';
import { DashboardBasePage } from './DashboardBasePage';
import { FilamentTable } from './FilamentTable';

export type ResourceConfig = {
  /** List path, e.g. /admin/clients */
  path: string;
  /** h1 on the list page */
  heading: string;
  /** Label of the create button on the list page (if any) */
  createLabel?: string;
};

/** Generic Filament resource: list page + view / edit / create pages. */
export class ResourcePage extends DashboardBasePage {
  readonly table: FilamentTable;

  constructor(page: Page, readonly config: ResourceConfig) {
    super(page);
    this.table = new FilamentTable(page);
  }

  async gotoList() {
    const res = await this.visit(this.config.path);
    await this.expectHeading(this.config.heading);
    return res;
  }

  async gotoCreate() {
    const res = await this.visit(`${this.config.path}/create`);
    await expect(this.heading()).toBeVisible();
    return res;
  }

  createButton(): Locator {
    return this.page.getByRole('link', { name: this.config.createLabel ?? /^إضافة/ }).first();
  }

  /** Clicks the list page's create button and waits until the create form is booted. */
  async clickCreate() {
    await this.createButton().click();
    await this.page.waitForURL(new RegExp(`${this.config.path}/create$`));
    await this.page.waitForLoadState('networkidle'); // Livewire/Alpine must be booted before the form reacts
    await expect(this.createSubmit()).toBeVisible();
  }

  /** The form's submit button on a create page ("إضافة"). */
  createSubmit(): Locator {
    return this.page.locator('form#form, form[wire\\:submit="create"]').getByRole('button', { name: 'إضافة', exact: true });
  }

  /** The form's submit button on an edit page ("حفظ التغييرات"). Never click it in safe mode. */
  saveSubmit(): Locator {
    return this.main.getByRole('button', { name: 'حفظ التغييرات' });
  }

  /** Opens the view page of the first row whose text matches. Returns the record id from the URL. */
  async openRowAction(rowText: string | RegExp, action: 'عرض' | 'تعديل'): Promise<string> {
    const row = this.table.row(rowText).first();
    await this.table.rowAction(row, action).click();
    await this.page.waitForURL(new RegExp(`${this.config.path}/\\d+${action === 'تعديل' ? '/edit' : '$'}`));
    await this.page.waitForLoadState('networkidle');
    return this.page.url().match(/\/(\d+)(\/edit)?$/)?.[1] ?? '';
  }
}
