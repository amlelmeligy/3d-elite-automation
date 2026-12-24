import { test, expect } from '../../src/fixtures/website';
import { env } from '../../src/config/env';
import { NON_EXISTENT_PHONE } from '../../src/data/website';

// Fresh, logged-out context for every auth test (never touch the shared employee storageState here).
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Auth', () => {
  test('login page renders with phone, password and submit @smoke', async ({ loginPage, page }) => {
    await loginPage.goto();
    await expect(loginPage.heading('تسجيل الدخول')).toBeVisible();
    await expect(loginPage.phone).toHaveAttribute('placeholder', '05XXXXXXXX');
    await expect(loginPage.password).toBeVisible();
    await expect(loginPage.submit).toBeVisible();
    await expect(page.getByText('الحسابات تنشئها الإدارة، ولا يوجد تسجيل ذاتي.')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('shows required error when submitting an empty form @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.submit.click();
    await expect(loginPage.formError('أدخل رقم الجوال وكلمة المرور للمتابعة.')).toBeVisible();
    await expect(loginPage.phone).toHaveAttribute('aria-invalid', 'true');
    await expect(loginPage.password).toHaveAttribute('aria-invalid', 'true');
  });

  test('shows validation error for phone not starting with 05 @regression', async ({ loginPage, page, blockedWrites }) => {
    await loginPage.goto();
    await loginPage.login('0612345678', 'Whatever123');
    await expect(loginPage.formError('أدخل رقم جوال صحيحًا يبدأ بـ 05.')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    expect(blockedWrites).toEqual([]);
  });

  test('shows validation error for a too-short phone @regression', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login('0512', 'Whatever123');
    await expect(loginPage.formError('أدخل رقم جوال صحيحًا يبدأ بـ 05.')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('shows an error for invalid credentials (non-existent phone) @regression', async ({ loginPage, page }) => {
    await loginPage.goto();
    const response = page.waitForResponse((r) => r.url().endsWith('/employee/login') && r.request().method() === 'POST');
    await loginPage.login(NON_EXISTENT_PHONE, 'WrongPass123');
    expect((await response).status()).toBe(422);
    await expect(loginPage.formError('رقم الجوال أو كلمة المرور غير صحيحة. تحقّق منهما وحاول مرة أخرى.')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('redirects a protected route to /login when not authenticated @smoke', async ({ page }) => {
    await page.goto('/dashboard/sessions', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/login\?redirect=\/dashboard\/sessions/);
  });

  test('logs in successfully and lands on /dashboard @smoke', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(env.employee.phone(), env.employee.password());
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { level: 1, name: /^مرحبًا،/ })).toBeVisible();
  });

  test('logs out from the account menu and protects the dashboard again @smoke', async ({ loginPage, homePage, page }) => {
    // Own fresh login: logging out revokes THIS token only, never the shared storageState token.
    await loginPage.goto();
    await loginPage.login(env.employee.phone(), env.employee.password());
    await expect(homePage.greeting).toBeVisible();
    const menu = await homePage.openAccountMenu();
    await menu.getByRole('button', { name: 'تسجيل الخروج' }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/login/);
  });
});
