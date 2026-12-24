import { Locator, Page } from '@playwright/test';

/** Notifications dialog opened from the bell in the header. NOTE: opening it calls GET /employee/notifications, which marks them as read. */
export class NotificationsPanel {
  readonly root: Locator;
  readonly heading: Locator;
  readonly loadError: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByRole('dialog', { name: 'التنبيهات' });
    this.heading = this.root.getByRole('heading', { name: 'التنبيهات' });
    this.loadError = this.root.getByText('تعذّر تحميل الإشعارات.');
  }
}
