import { test, expect } from '../../src/fixtures/website';
import { mockCreateCustomer } from '../../src/utils/website-mocks';
import { uniqueCustomer } from '../../src/data/website';

test.describe('Customers', () => {
  test('customer list loads with count, cards and pagination @smoke', async ({ customersPage, employeeApi }) => {
    await customersPage.goto();
    const { data } = await employeeApi.json('/employee/clients?per_page=1');
    test.skip(data.total === 0, 'No customers in the shop');
    await expect(customersPage.page.getByText(new RegExp(`^${data.total} عملاء?$`))).toBeVisible();
    await expect(customersPage.cards.first()).toBeVisible();
    await expect(customersPage.page.getByText(/^عرض 1–\d+ من \d+$/)).toBeVisible();
  });

  test('switches between cards and table view @regression', async ({ customersPage }) => {
    await customersPage.goto();
    await customersPage.page.getByRole('button', { name: 'عرض الجدول' }).click();
    await expect(customersPage.table).toBeVisible();
    await expect(customersPage.table.getByRole('columnheader')).toHaveText(['العميل', 'رقم الجوال', 'آخر قياس معتمد', 'الإجراء']);
    await customersPage.page.getByRole('button', { name: 'عرض البطاقات' }).click();
    await expect(customersPage.table).toBeHidden();
    await expect(customersPage.cards.first()).toBeVisible();
  });

  for (const by of ['name', 'code', 'phone'] as const) {
    test(`finds a customer by ${by} @regression`, async ({ customersPage }) => {
      await customersPage.goto();
      test.skip((await customersPage.cards.count()) === 0, 'No customers to search for');
      const card = await customersPage.readCard(customersPage.cards.first());
      await customersPage.searchFor(card[by]);
      await expect(customersPage.cards.filter({ hasText: card.name }).first()).toBeVisible();
      await expect(customersPage.cards.filter({ hasText: `كود ${card.code}` }).first()).toBeVisible();
    });
  }

  test('shows an empty state when no customer matches @regression', async ({ customersPage }) => {
    await customersPage.goto();
    await customersPage.searchFor('zzqq-no-such-customer');
    await expect(customersPage.noResults).toBeVisible();
    await expect(customersPage.cards).toHaveCount(0);
  });

  test('opens customer details with latest measurements and sessions history @smoke', async ({ customersPage, customerDetailsPage, page }) => {
    await customersPage.goto();
    test.skip((await customersPage.cards.count()) === 0, 'No customers');
    const card = await customersPage.readCard(customersPage.cards.first());
    await customersPage.cards.first().click();
    await expect(page).toHaveURL(/\/dashboard\/customers\/\d+$/);
    const id = page.url().split('/').pop();
    await expect(customerDetailsPage.heading(card.name)).toBeVisible();
    await expect(page.getByText(new RegExp(`^كود ${card.code} ·`))).toBeVisible(); // sidebar shows the code without the phone
    await expect(customerDetailsPage.newMeasurement).toHaveAttribute('href', `/dashboard/measurements/new?customer=${id}`);
    await expect(customerDetailsPage.sessionsHistory.getByRole('heading', { name: 'جلسات القياس — الأحدث أولًا' })).toBeVisible();
    if ((await customerDetailsPage.sessionLinks.count()) > 0) {
      await expect(customerDetailsPage.sessionLinks.first()).toHaveAttribute('href', /\/dashboard\/sessions\/\d+$/);
    }
  });

  test('shows a 404 page for a non-existent customer @regression', async ({ page }) => {
    const res = await page.goto('/dashboard/customers/99999999', { waitUntil: 'networkidle' });
    expect(res?.status()).toBe(404);
    await expect(page.getByText('الصفحة غير موجودة')).toBeVisible();
  });

  test.describe('Add customer', () => {
    test.beforeEach(async ({ customersPage }) => {
      await customersPage.goto();
      await customersPage.addButton.click();
      await expect(customersPage.dialog.root).toBeVisible();
    });

    test('shows required errors when saving an empty form @regression', async ({ customersPage, blockedWrites }) => {
      const d = customersPage.dialog;
      await d.save.click();
      await expect(d.formAlert).toHaveText('أكمل الحقول المطلوبة لحفظ العميل.');
      await expect(d.error('أدخل اسم العميل.')).toBeVisible();
      await expect(d.error('أدخل رقم الجوال.')).toBeVisible();
      await expect(d.name).toHaveAttribute('aria-invalid', 'true');
      expect(blockedWrites).toEqual([]); // nothing was sent
    });

    for (const phone of ['0612345678', '0512']) {
      test(`rejects phone "${phone}" (must be 05 + 8 digits) @regression`, async ({ customersPage, blockedWrites }) => {
        const d = customersPage.dialog;
        await d.fill('AT-Validation', phone);
        await d.save.click();
        await expect(d.error('أدخل رقم جوال صحيحًا يبدأ بـ 05.')).toBeVisible();
        await expect(d.phone).toHaveAttribute('aria-invalid', 'true');
        expect(blockedWrites).toEqual([]);
      });
    }

    test('cancel closes the dialog without saving @regression', async ({ customersPage, blockedWrites }) => {
      await customersPage.dialog.fill('AT-Cancel', '0598765432');
      await customersPage.dialog.cancel.click();
      await expect(customersPage.dialog.root).toBeHidden();
      expect(blockedWrites).toEqual([]);
    });

    test('saves a valid customer and shows a success toast @mocked', async ({ customersPage, page }) => {
      const calls = await mockCreateCustomer(page, 'AT-Mock Customer', '0598765432');
      await customersPage.dialog.fill('AT-Mock Customer', '0598765432');
      await customersPage.dialog.save.click();
      await customersPage.expectToast('تم حفظ العميل');
      await expect(customersPage.dialog.root).toBeHidden();
      expect(calls).toHaveLength(1);
      expect(calls[0].body).toEqual({ name: 'AT-Mock Customer', phone: '598765432', dial_code: '966' });
    });
  });

  test.describe('Add customer (real write)', () => {
    test.use({ writeGuard: false });

    test('creates a real "AT-" customer @write', async ({ requireWrite, customersPage }) => {
      // No delete in the employee UI – AT- customers must be cleaned up from the admin dashboard.
      const c = uniqueCustomer();
      await customersPage.goto('?add=1');
      await customersPage.dialog.fill(c.name, c.phone);
      await customersPage.dialog.save.click();
      await customersPage.expectToast('تم حفظ العميل');
      await customersPage.searchFor(c.phone);
      await expect(customersPage.cards.filter({ hasText: c.name })).toHaveCount(1);
    });
  });
});
