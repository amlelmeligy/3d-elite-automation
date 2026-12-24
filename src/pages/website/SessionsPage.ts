import { Locator, Page, expect } from '@playwright/test';
import { WebsitePage } from './WebsitePage';
import { SESSION_STATUSES, SessionStatus } from '../../data/website';

export class SessionsPage extends WebsitePage {
  readonly statusTabs: Locator;
  readonly cards: Locator;
  readonly table: Locator;
  readonly pagination: Locator;
  readonly rangeLabel: Locator;

  constructor(page: Page) {
    super(page);
    this.statusTabs = page.getByRole('navigation', { name: 'تصفية الجلسات حسب الحالة' });
    this.cards = page.getByRole('main').getByRole('link', { name: /عرض الجلسة$/ });
    this.table = page.getByRole('main').getByRole('table');
    this.pagination = page.getByRole('navigation', { name: 'التنقل بين الصفحات' });
    this.rangeLabel = page.getByText(/^عرض \d+–\d+ من \d+$/);
  }

  async goto(status?: SessionStatus) {
    await this.open('/dashboard/sessions' + (status ? `?status=${status}` : ''));
    await expect(this.heading('الجلسات')).toBeVisible();
  }

  tab(status: SessionStatus | 'all'): Locator {
    const label = status === 'all' ? 'الكل' : SESSION_STATUSES[status];
    return this.statusTabs.getByRole('link', { name: new RegExp(`^${label} \\(`) });
  }

  /** Count shown in a tab label, e.g. "معتمدة ( 35 )" -> 35. */
  async tabCount(status: SessionStatus | 'all'): Promise<number> {
    const text = await this.tab(status).innerText();
    return Number(text.replace(/\D/g, ''));
  }
}
