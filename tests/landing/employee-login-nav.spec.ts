import { Page } from '@playwright/test';
import { test, expect } from '../../src/fixtures/landing';
import { AR } from '../../src/data/landing';

/** Asserts we are on the employee login page (owned by the website area – only checked superficially here). */
async function expectLoginPage(page: Page) {
  await expect(page).toHaveURL(/\/login$/);
  await expect(page).toHaveTitle(AR.login.title);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.login.h1);
  await expect(page.getByLabel(AR.login.phone)).toBeVisible();
  await expect(page.getByLabel(AR.login.password)).toBeVisible();
  await expect(page.getByRole('button', { name: AR.login.submit, exact: true })).toBeVisible();
}

test.describe('Navigation to employee login', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('header "staff login" button opens the employee login page @regression', async ({ homePage, page }) => {
    await homePage.headerLink(AR.staffLogin).click();
    await expectLoginPage(page);
  });

  test('employees section button opens the employee login page @regression', async ({ homePage, page }) => {
    const btn = homePage.section('employees').getByRole('link', { name: AR.staffLogin });
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expectLoginPage(page);
  });

  test('closing CTA "staff login" opens the employee login page @regression', async ({ homePage, page }) => {
    const btn = homePage.ctaSection.getByRole('link', { name: AR.staffLogin });
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expectLoginPage(page);
  });

  test('mobile header "staff sign in" opens the employee login page @responsive', async ({ homePage, page, isMobile }) => {
    test.skip(!isMobile, 'mobile-only header button');
    await homePage.header.getByRole('link', { name: AR.staffLoginShort, exact: true }).click();
    await expectLoginPage(page);
  });
});
