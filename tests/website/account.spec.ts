import { test, expect } from '../../src/fixtures/website';
import { mockChangePassword, mockLanguageSave } from '../../src/utils/website-mocks';

test.describe('Account', () => {
  test.beforeEach(async ({ accountPage }) => {
    await accountPage.goto();
  });

  test('shows the profile name and phone as read-only fields from /employee/profile @smoke', async ({ accountPage, employeeApi }) => {
    const { data } = await employeeApi.json('/employee/profile');
    await expect(accountPage.name).toHaveValue(data.profile.name);
    await expect(accountPage.name).toBeDisabled();
    await expect(accountPage.phone).toBeDisabled();
    // UI shows "0512 345 676" for phone "512345676"
    await expect.poll(async () => (await accountPage.phone.inputValue()).replace(/\D/g, '')).toBe(`0${data.profile.phone}`);
  });

  test('switches the language to English (LTR) and back to Arabic (RTL) @regression', async ({ accountPage, page }) => {
    const calls = await mockLanguageSave(page); // the choice is saved on the profile – mocked
    await expect(accountPage.arabic).toHaveAttribute('aria-pressed', 'true');
    await accountPage.english.click();
    await accountPage.expectDirection('ltr');
    await expect(page.locator('html')).toHaveAttribute('lang', /^en/);
    await expect(page.getByRole('heading', { level: 1, name: 'My account' })).toBeVisible();
    await expect(accountPage.english).toHaveAttribute('aria-pressed', 'true');
    // Right after a language switch the page re-renders with the new locale and a click can be lost,
    // so retry the (idempotent) click until the direction flips.
    await expect(async () => {
      await accountPage.arabic.click();
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl', { timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
    await expect(page.getByRole('heading', { level: 1, name: 'حسابي' })).toBeVisible();
    expect(calls[0].body).toEqual({ language: 'en' });
    expect(calls.at(-1)!.body).toEqual({ language: 'ar' });
  });

  test('header EN toggle switches the whole site to LTR @regression', async ({ accountPage, page }) => {
    await mockLanguageSave(page);
    await accountPage.languageToggle.click();
    await accountPage.expectDirection('ltr');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Home' }).first()).toBeVisible();
  });

  test('change password: shows required errors on empty submit @regression', async ({ accountPage, blockedWrites }) => {
    await accountPage.savePassword.click();
    await expect(accountPage.passwordAlert).toHaveText('لم تُحفظ كلمة المرور. راجع الحقول المحددة.');
    await expect(accountPage.passwordForm.getByText('أدخل كلمة المرور الحالية.')).toBeVisible();
    await expect(accountPage.passwordForm.getByText('أدخل كلمة المرور الجديدة.')).toBeVisible();
    await expect(accountPage.passwordForm.getByText('أعد إدخال كلمة المرور الجديدة.')).toBeVisible();
    expect(blockedWrites).toEqual([]);
  });

  test('change password: requires at least 8 characters @regression', async ({ accountPage, blockedWrites }) => {
    await accountPage.fillPasswords('Current123', '123', '123');
    await accountPage.savePassword.click();
    await expect(accountPage.passwordForm.getByText('استخدم 8 أحرف على الأقل.')).toBeVisible();
    await expect(accountPage.newPassword).toHaveAttribute('aria-invalid', 'true');
    expect(blockedWrites).toEqual([]);
  });

  test('change password: confirmation must match @regression', async ({ accountPage, blockedWrites }) => {
    await accountPage.fillPasswords('Current123', 'NewPass123', 'NewPass124');
    await accountPage.savePassword.click();
    await expect(accountPage.passwordForm.getByText('كلمتا المرور غير متطابقتين.')).toBeVisible();
    await expect(accountPage.confirmPassword).toHaveAttribute('aria-invalid', 'true');
    expect(blockedWrites).toEqual([]);
  });

  test('change password: show-password toggle reveals the value @regression', async ({ accountPage }) => {
    await accountPage.currentPassword.fill('Secret123');
    await expect(accountPage.currentPassword).toHaveAttribute('type', 'password');
    await accountPage.passwordForm.getByRole('button', { name: 'عرض كلمة المرور' }).first().click();
    await expect(accountPage.currentPassword).toHaveAttribute('type', 'text');
  });

  test('change password: valid form is submitted and success is shown @mocked', async ({ accountPage }) => {
    const calls = await mockChangePassword(accountPage.page);
    await accountPage.fillPasswords('Current123', 'NewPass123', 'NewPass123');
    await accountPage.savePassword.click();
    await expect.poll(() => calls.length).toBe(1);
    expect(calls[0].body).toEqual({ current_password: 'Current123', password: 'NewPass123', password_confirmation: 'NewPass123' });
    await expect(accountPage.passwordForm.getByText('تعذّر حفظ كلمة المرور', { exact: false })).toBeHidden();
    await expect(accountPage.page.getByText(/تم (تغيير|حفظ|تحديث) كلمة المرور/).first()).toBeVisible();
  });
});
