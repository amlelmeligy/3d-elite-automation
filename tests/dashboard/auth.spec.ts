import { test, expect } from '../../src/fixtures/dashboard';
import { env } from '../../src/config/env';
import { MESSAGES, UNKNOWN_ADMIN_EMAIL } from '../../src/data/dashboard';
import { DashboardBasePage } from '../../src/pages/dashboard/DashboardBasePage';

/**
 * Flow 1 – Admin authentication.
 * Runs in a FRESH context (no storageState). Wrong-password checks use a NON-EXISTENT email
 * so the real admin is never throttled/locked. Filament rate-limits login to 5 attempts/min per IP,
 * so this file keeps real submissions to 2 (wrong creds + one successful login that also logs out).
 */
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Dashboard auth', () => {
  test('redirects /admin to the login page when unauthenticated @smoke', async ({ page, adminLogin }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(adminLogin.submit).toBeVisible();
  });

  test('redirects a deep admin URL to the login page when unauthenticated', async ({ page }) => {
    await page.goto('/admin/measurement-sessions');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('login page renders its form @smoke', async ({ adminLogin, page }) => {
    await adminLogin.goto();
    await expect(page).toHaveTitle(/3D Elit/);
    await expect(adminLogin.title).toBeVisible();
    await expect(adminLogin.email).toBeVisible();
    await expect(adminLogin.email).toHaveAttribute('type', 'email');
    await expect(adminLogin.password).toHaveAttribute('type', 'password');
    await expect(adminLogin.submit).toBeEnabled();
  });

  test('password reveal toggle shows the typed password', async ({ adminLogin }) => {
    await adminLogin.goto();
    await adminLogin.password.fill('abc123');
    await adminLogin.revealPassword.click();
    await expect(adminLogin.password).toHaveAttribute('type', 'text');
  });

  test('blocks submitting an empty form (required fields)', async ({ adminLogin, page }) => {
    await adminLogin.goto();
    await adminLogin.submit.click();
    expect(await adminLogin.validationMessage(adminLogin.email)).not.toBe('');
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(adminLogin.error).toHaveCount(0);
  });

  test('blocks an email without "@" (format validation)', async ({ adminLogin, page }) => {
    await adminLogin.goto();
    await adminLogin.email.fill('not-an-email');
    await adminLogin.password.fill('whatever123');
    await adminLogin.submit.click();
    expect(await adminLogin.validationMessage(adminLogin.email)).toMatch(/@/);
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('requires the password when only the email is filled', async ({ adminLogin }) => {
    await adminLogin.goto();
    await adminLogin.email.fill(UNKNOWN_ADMIN_EMAIL);
    await adminLogin.submit.click();
    expect(await adminLogin.validationMessage(adminLogin.password)).not.toBe('');
  });

  test('shows an error for wrong credentials (unknown email)', async ({ adminLogin, page }) => {
    await adminLogin.goto();
    await adminLogin.login(UNKNOWN_ADMIN_EMAIL, 'Wrong-Pass-123');
    await expect(adminLogin.error).toHaveText(MESSAGES.loginFailed);
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('logs in with valid admin credentials and logs out @smoke', async ({ adminLogin, page }) => {
    // Own fresh login → logging out here never invalidates the shared .auth/admin.json session.
    await adminLogin.goto();
    await adminLogin.login(env.admin.email(), env.admin.password());
    await page.waitForURL((u) => !/\/auth\/login/.test(u.pathname));
    await expect(page).toHaveURL(/\/admin\/?$/);
    const shell = new DashboardBasePage(page);
    await expect(shell.userMenuButton).toBeVisible();
    await expect(shell.heading()).toBeVisible();

    await shell.logout();
    await expect(page).toHaveURL(/\/auth\/login/);
    // session is really gone
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/auth\/login/);
  });
});
