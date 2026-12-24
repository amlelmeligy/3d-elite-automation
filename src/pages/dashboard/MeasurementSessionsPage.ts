import { Locator, Page, expect } from '@playwright/test';
import { ResourcePage } from './ResourcePage';

/** /admin/measurement-sessions list + session view page. Never approve/reject. */
export class MeasurementSessionsPage extends ResourcePage {
  readonly exportButton: Locator;

  constructor(page: Page) {
    super(page, { path: '/admin/measurement-sessions', heading: 'جلسات القياس' });
    this.exportButton = page.getByRole('button', { name: 'تصدير', exact: true });
  }

  exportOption(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  async gotoSession(id: string | number) {
    const res = await this.visit(`${this.config.path}/${id}`);
    await this.expectHeading(`جلسة ${id}`);
    return res;
  }

  // ---- session view page ----
  /** Section/card by its heading text (e.g. "مقاسات الثوب", "تفاصيل الجلسة", "حالة المراجعة"). */
  section(title: string): Locator {
    return this.main.locator('section, .fi-section, .fi-wi-widget, div').filter({ has: this.page.getByRole('heading', { name: title, exact: true }) }).last();
  }

  valuesTable(): Locator {
    return this.main.locator('table').filter({ has: this.page.getByRole('columnheader', { name: 'قيمة الخياط' }) });
  }

  downloadFileButton(): Locator {
    return this.headerButton('تنزيل ملف المقاسات');
  }

  pdfSheetButton(): Locator {
    return this.headerButton('ورقة المقاسات PDF');
  }

  approveOrRejectButtons(): Locator {
    return this.headerActions.getByRole('button', { name: /اعتماد|رفض/ });
  }

  async expectStatusBadge(status: string) {
    await expect(this.main.getByText(status, { exact: true }).first()).toBeVisible();
  }
}
