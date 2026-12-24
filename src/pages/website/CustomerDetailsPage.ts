import { Locator, Page } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

export class CustomerDetailsPage extends WebsitePage {
  readonly newMeasurement: Locator;
  readonly latestApproved: Locator;
  readonly sessionsHistory: Locator;
  readonly sessionLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.newMeasurement = page.getByRole('main').getByRole('link', { name: 'قياس جديد', exact: true }).last();
    this.latestApproved = page.getByRole('region', { name: 'آخر مقاسات معتمدة' });
    this.sessionsHistory = page.getByRole('region', { name: /^جلسات القياس/ });
    this.sessionLinks = this.sessionsHistory.getByRole('link', { name: /عرض الجلسة$/ });
  }

  async goto(id: number) {
    await this.open(`/dashboard/customers/${id}`);
  }
}
