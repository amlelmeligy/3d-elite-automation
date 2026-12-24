import { test, expect } from '../../src/fixtures/dashboard';
import { PROFILE_PAGE } from '../../src/data/dashboard';

/** Flow 9 – General settings & admin profile. READ ONLY: the forms are never saved. */
test.describe('Dashboard settings and profile', () => {
  test('general settings shows contact and measurements-file sections @smoke', async ({ settings }) => {
    const s = settings('/admin/general-settings', 'الإعدادات العامة');
    const res = await s.goto();
    await s.expectNoServerError(res);
    await expect(s.sectionHeading('اتصل بنا')).toBeVisible();
    await expect(s.sectionHeading('ملف المقاسات')).toBeVisible();
    await s.expectFields(['البريد الإلكتروني', 'هاتف الدعم الفني', 'رقم الواتساب', 'وصف الموقع']);
    await expect(s.saveButton()).toBeVisible(); // never clicked
  });

  test('general settings has valid stored support contacts', async ({ settings, page }) => {
    const s = settings('/admin/general-settings', 'الإعدادات العامة');
    await s.goto();
    const email = await page.locator('[id="form.support_email"]').inputValue();
    if (email) expect(email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    const phone = await page.locator('[id="form.support_phone"]').inputValue();
    if (phone) expect(phone.replace(/\D/g, '')).toMatch(/^\d{8,12}$/);
  });

  test('general settings shows the map location picker', async ({ settings, page }) => {
    const s = settings('/admin/general-settings', 'الإعدادات العامة');
    await s.goto();
    await expect(page.getByText('الموقع على الخريطة')).toBeVisible();
    await expect(page.locator('[id="form.latitude"]')).toBeAttached();
    await expect(page.locator('[id="form.longitude"]')).toBeAttached();
  });

  test('profile shows the admin data with empty password fields', async ({ settings, page }) => {
    const s = settings(PROFILE_PAGE.path, PROFILE_PAGE.heading);
    const res = await s.goto();
    await s.expectNoServerError(res);
    await expect(s.sectionHeading('المعلومات الأساسية')).toBeVisible();
    await expect(page.locator('[id="form.name"]')).not.toHaveValue('');
    await expect(page.locator('[id="form.email"]')).toHaveValue(/@/);
    await expect(page.locator('[id="form.password"]')).toHaveValue('');
    await expect(page.locator('[id="form.password_confirmation"]')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'حفظ التغييرات' })).toBeVisible(); // never clicked
  });

  test('profile name matches the greeting on the home dashboard', async ({ settings, shell, page }) => {
    const s = settings(PROFILE_PAGE.path, PROFILE_PAGE.heading);
    await s.goto();
    const name = (await page.locator('[id="form.name"]').inputValue()).trim();
    await shell.visit('/admin');
    await expect(shell.heading()).toContainText(name.split(' ')[0]);
  });
});
