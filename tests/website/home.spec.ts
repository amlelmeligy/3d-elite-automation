import { test, expect } from '../../src/fixtures/website';
import { EMPLOYEE } from '../../src/data/website';

test.describe('Home', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('greets the logged-in employee by name @smoke', async ({ homePage }) => {
    await expect(homePage.greeting).toHaveText(`مرحبًا، ${EMPLOYEE.name}`);
    await expect(homePage.accountButton).toContainText(EMPLOYEE.name);
  });

  test('shows the main navigation links @smoke', async ({ homePage }) => {
    await expect(homePage.navLink('الرئيسية')).toHaveAttribute('href', '/dashboard');
    await expect(homePage.navLink('العملاء')).toHaveAttribute('href', '/dashboard/customers');
    await expect(homePage.navLink('قياس جديد')).toHaveAttribute('href', '/dashboard/measurements/new');
    await expect(homePage.navLink('الجلسات')).toHaveAttribute('href', '/dashboard/sessions');
  });

  test('daily summary shows the three status widgets linking to filtered sessions @regression', async ({ homePage }) => {
    await expect(homePage.todaySummary.getByRole('heading', { name: 'ملخص اليوم' })).toBeVisible();
    await expect(homePage.todaySummary.getByText('بتوقيت السعودية')).toBeVisible();
    for (const [status, label] of [['processing', 'قيد التحليل'], ['ready_for_review', 'جاهزة للمراجعة'], ['approved', 'معتمدة']] as const) {
      await expect(homePage.todaySummary.getByRole('heading', { level: 3, name: label })).toBeVisible();
      await expect(homePage.summaryCardLink(status)).toBeVisible();
    }
  });

  test('daily summary counts match the /employee/home API @regression', async ({ homePage, employeeApi }) => {
    const { data } = await employeeApi.json('/employee/home');
    await expect(homePage.todaySummary.getByRole('img', { name: data.today.distribution_label })).toBeVisible();
    await expect(homePage.todaySummary.getByRole('heading', { name: 'جلسات القياس' }).locator('xpath=following::p[1]')).toHaveText(String(data.today.total));
  });

  test('collapses and expands the daily summary sidebar @regression', async ({ homePage, page }) => {
    const toggle = homePage.todaySummary.getByRole('button', { name: 'طي ملخص اليوم' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.click();
    await expect(page.getByRole('button', { name: /ملخص اليوم/ }).first()).toHaveAttribute('aria-expanded', 'false');
  });

  test('new-measurement CTA opens the measurement wizard @smoke', async ({ homePage, page }) => {
    await expect(homePage.newMeasurement.getByRole('heading', { name: 'قياس جديد' })).toBeVisible();
    await expect(homePage.smartMethodLink).toHaveAttribute('href', '/dashboard/measurements/new?method=smart');
    await expect(homePage.manualMethodLink).toHaveAttribute('href', '/dashboard/measurements/new?method=manual');
    await homePage.startMeasurementCta.click();
    await expect(page).toHaveURL(/\/dashboard\/measurements\/new/);
    await expect(page.getByRole('heading', { level: 1, name: 'قياس جديد' })).toBeVisible();
  });

  test('client search box sends the query to the customers page @regression', async ({ homePage, page }) => {
    await expect(homePage.customerAccess.getByText('ابحث بالاسم أو رقم الجوال أو كود العميل.')).toBeVisible();
    await homePage.sidebarSearch.fill('خالد');
    await homePage.sidebarSearch.press('Enter');
    await expect(page).toHaveURL(/\/dashboard\/customers\?q=/);
    await expect(page.getByRole('heading', { level: 1, name: 'العملاء' })).toBeVisible();
  });

  test('shows recent clients and recent sessions sections @regression', async ({ homePage, page }) => {
    await expect(homePage.recentClients.getByRole('heading', { name: 'العملاء الجدد' })).toBeVisible();
    await expect(homePage.recentClients.getByRole('link', { name: 'عرض الكل — العملاء' })).toHaveAttribute('href', '/dashboard/customers');
    await expect(homePage.customerAccess.getByRole('link', { name: 'إضافة عميل جديد' })).toHaveAttribute('href', '/dashboard/customers?add=1');
    await expect(homePage.recentSessions.getByRole('heading', { name: 'آخر الجلسات' })).toBeVisible();
    await expect(homePage.recentSessions.getByRole('link', { name: 'كل الجلسات' })).toHaveAttribute('href', '/dashboard/sessions');
    await expect(homePage.recentSessions.getByText(/^عدد الجلسات: \d+$/)).toBeVisible();
    const clients = homePage.recentClients.getByRole('link', { name: /كود \d+/ });
    if ((await clients.count()) > 0) {
      await clients.first().click();
      await expect(page).toHaveURL(/\/dashboard\/customers\/\d+$/);
    }
  });
});
