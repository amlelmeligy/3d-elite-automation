import { test, expect } from '../../src/fixtures/website';

test.describe('Notifications', () => {
  // GET /employee/notifications marks notifications as read -> ONE visit, in ONE test only.
  test('opens the notifications panel and the list renders @smoke', async ({ homePage, notificationsPanel, page }) => {
    await homePage.goto();
    const response = page.waitForResponse((r) => r.url().includes('/employee/notifications') && r.request().method() === 'GET');
    await homePage.notificationsButton.click();
    const res = await response;
    expect(res.status()).toBe(200);
    const body = await res.json();
    await expect(notificationsPanel.root).toBeVisible();
    await expect(notificationsPanel.heading).toBeVisible();
    await expect(notificationsPanel.loadError).toBeHidden();
    const items = body.data?.notifications?.items ?? body.data?.items ?? [];
    if (items.length === 0) {
      await expect(notificationsPanel.root.getByText(/لا (جديد|توجد)/).first()).toBeVisible();
    } else {
      await expect(notificationsPanel.root.getByRole('listitem').first()).toBeVisible();
    }
  });
});
