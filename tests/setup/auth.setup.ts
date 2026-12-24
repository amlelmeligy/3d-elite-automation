import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import { env, AUTH } from '../../src/config/env';

setup.beforeAll(() => fs.mkdirSync('.auth', { recursive: true }));

setup('authenticate employee (website)', async ({ page }) => {
  await page.goto(env.websiteUrl + '/login', { waitUntil: 'networkidle' }); // wait for Nuxt hydration, otherwise typed chars are lost
  const phone = page.getByRole('textbox', { name: 'رقم الجوال' });
  await phone.click();
  await phone.pressSequentially(env.employee.phone(), { delay: 20 }); // masked input: fill() does not trigger it
  await expect(phone).toHaveValue(/\d{3}/);
  await page.getByRole('textbox', { name: 'كلمة المرور' }).fill(env.employee.password());
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL(/\/dashboard/, { waitUntil: 'commit' });
  await expect(page.getByRole('link', { name: /الرئيسية/ }).first()).toBeVisible();
  await page.context().storageState({ path: AUTH.employee });
});

setup('authenticate admin (dashboard)', async ({ page }) => {
  await page.goto(env.dashboardUrl + '/auth/login');
  await page.locator('input[type=email], input[id*=email]').first().fill(env.admin.email());
  await page.locator('input[type=password]').first().fill(env.admin.password());
  await page.locator('button[type=submit]').first().click();
  await page.waitForURL((u) => !/login/.test(u.href));
  await expect(page).toHaveURL(/\/admin/);
  await page.context().storageState({ path: AUTH.admin });
});
