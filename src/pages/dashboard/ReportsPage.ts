import { Locator, Page } from '@playwright/test';
import { DashboardBasePage } from './DashboardBasePage';
import { FilamentTable } from './FilamentTable';

/** /admin/measurement-reports – KPIs, breakdowns and per-employee table. */
export class ReportsPage extends DashboardBasePage {
  static readonly path = '/admin/measurement-reports';
  readonly byEmployeeTable: FilamentTable;
  readonly exportExcel: Locator;
  readonly exportPdf: Locator;

  constructor(page: Page) {
    super(page);
    this.byEmployeeTable = new FilamentTable(page, page.locator('main table').filter({ has: page.getByRole('columnheader', { name: 'الموظف' }) }), 'tbody tr');
    this.exportExcel = page.getByRole('button', { name: 'تصدير Excel' });
    this.exportPdf = page.getByRole('button', { name: 'تصدير PDF' });
  }

  async goto() {
    const res = await this.visit(ReportsPage.path);
    await this.expectHeading('تقارير القياس');
    return res;
  }

  /** Card/section containing a heading. */
  card(title: string): Locator {
    return this.main.locator('div').filter({ has: this.page.getByRole('heading', { name: title }) }).last();
  }
}
