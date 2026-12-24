import { Locator, Page } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

export class SessionDetailsPage extends WebsitePage {
  readonly values: Locator;
  readonly valueItems: Locator;
  readonly lockedNote: Locator;
  readonly approvedPanel: Locator;
  readonly beforeApproval: Locator;
  readonly approveButton: Locator;
  readonly approveDialog: Locator;

  constructor(page: Page) {
    super(page);
    this.values = page.getByRole('region', { name: 'مقاسات الثوب' });
    this.valueItems = this.values.getByRole('listitem');
    this.lockedNote = page.getByText('مقفلة — للقراءة فقط');
    this.approvedPanel = page.getByRole('heading', { level: 2, name: 'معتمدة ومقفلة' });
    this.beforeApproval = page.getByRole('heading', { level: 2, name: 'قبل الاعتماد' });
    this.approveButton = page.getByRole('main').getByRole('button', { name: 'اعتماد الجلسة' });
    this.approveDialog = page.getByRole('dialog', { name: 'اعتماد الجلسة؟' });
  }

  async goto(id: number) {
    await this.open(`/dashboard/sessions/${id}`);
  }

  /** Status badge text (e.g. "معتمدة") next to the title. */
  badge(text: string): Locator {
    return this.page.getByRole('main').getByText(text, { exact: true }).first();
  }

  valueInput(label: string): Locator {
    return this.values.getByRole('textbox', { name: label, exact: true });
  }

  valueItem(label: string): Locator {
    return this.valueItems.filter({ has: this.page.getByText(label, { exact: true }) }).first();
  }
}
