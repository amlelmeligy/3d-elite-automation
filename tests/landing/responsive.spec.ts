import { test, expect } from '../../src/fixtures/landing';
import { AR, EN, LANDING_ROUTES } from '../../src/data/landing';

test.describe('Responsive', () => {
  test.describe('mobile menu', () => {
    test.beforeEach(async ({ homePage, isMobile }) => {
      test.skip(!isMobile, 'mobile menu only exists on small screens');
      await homePage.goto();
    });

    test('hamburger is shown and desktop nav links are hidden @responsive', async ({ homePage }) => {
      await expect(homePage.mobileMenuButton).toBeVisible();
      await expect(homePage.mobileMenuButton).toHaveAttribute('aria-expanded', 'false');
      await expect(homePage.headerLink(AR.nav.features)).toBeHidden();
      await expect(homePage.header.getByRole('link', { name: AR.staffLoginShort, exact: true })).toBeVisible();
    });

    test('menu opens with all links and closes with the close button @responsive', async ({ homePage }) => {
      await homePage.openMobileMenu();
      const menu = homePage.mobileMenu;
      for (const label of Object.values(AR.nav)) await expect(menu.getByRole('link', { name: label, exact: true })).toBeVisible();
      await expect(menu.getByRole('link', { name: AR.footer.privacy })).toBeVisible();
      await expect(menu.getByRole('link', { name: AR.footer.terms })).toBeVisible();
      await expect(menu.getByRole('link', { name: AR.staffLogin })).toHaveAttribute('href', '/login');
      await expect(menu.getByRole('button', { name: AR.langToggle })).toBeVisible();

      await homePage.closeMobileMenu();
      await expect(homePage.mobileMenuButton).toHaveAttribute('aria-expanded', 'false');
    });

    test('menu closes with Escape @responsive', async ({ homePage, page }) => {
      await homePage.openMobileMenu();
      await page.keyboard.press('Escape');
      await expect(homePage.mobileMenu).toBeHidden();
    });

    test('menu anchor link scrolls to the section and closes the menu @responsive', async ({ homePage, page }) => {
      await homePage.openMobileMenu();
      await homePage.mobileMenu.getByRole('link', { name: AR.nav.faq, exact: true }).click();
      await expect(homePage.mobileMenu).toBeHidden();
      await expect(page).toHaveURL(/#faq$/);
      await expect(homePage.sectionHeading('faq')).toBeInViewport();
    });

    test('menu page link navigates to the privacy page @responsive', async ({ homePage, page }) => {
      await homePage.openMobileMenu();
      await homePage.mobileMenu.getByRole('link', { name: AR.footer.privacy }).click();
      await expect(page).toHaveURL(/\/privacy$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.privacy.h1);
    });

    test('language can be switched from the mobile menu @responsive', async ({ homePage, page }) => {
      await homePage.openMobileMenu();
      await homePage.mobileMenu.getByRole('button', { name: AR.langToggle }).click();
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(EN.home.h1);
    });
  });

  for (const path of Object.values(LANDING_ROUTES).filter((p) => p !== '/login')) {
    test(`no horizontal overflow on ${path} @responsive`, async ({ homePage, page }) => {
      await page.goto(path, { waitUntil: 'networkidle' });
      await homePage.waitForHydration();
      // scroll through the page so lazily revealed sections/images are laid out
      for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 800);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect.poll(() => homePage.horizontalOverflow(), { message: 'document wider than viewport' }).toBeLessThanOrEqual(0);
    });
  }
});
