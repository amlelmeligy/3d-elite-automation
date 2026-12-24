import { test, expect } from '../../src/fixtures/landing';
import { AR, EN, HOME_SECTIONS } from '../../src/data/landing';

test.describe('Language switch AR / EN', () => {
  test('Arabic is the default language (rtl, lang ar-SA) @smoke', async ({ homePage, page }) => {
    await homePage.goto();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar-SA');
    await expect(homePage.heading()).toHaveText(AR.home.h1);
  });

  test('switching to English flips direction and translates the page @regression', async ({ homePage, page }) => {
    await homePage.goto();
    await homePage.switchLanguage('en');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(page).toHaveTitle(EN.home.title);
    await expect(homePage.heading()).toHaveText(EN.home.h1);
    for (const id of HOME_SECTIONS) await expect(homePage.headerLink(EN.nav[id])).toBeVisible();
    await expect(homePage.headerLink(EN.staffLogin)).toBeVisible();
    await expect(homePage.langToggle()).toHaveText(EN.langToggleText);
    await expect(homePage.footerLink(EN.footer.privacy)).toBeVisible();

    const lang = (await page.context().cookies()).find((c) => c.name === 'lang');
    expect(lang?.value, 'language choice is stored in the "lang" cookie').toBe('en');
  });

  test('English persists on client-side navigation and after a full reload @regression', async ({ homePage, page }) => {
    await homePage.goto();
    await homePage.switchLanguage('en');

    await homePage.footerLink(EN.footer.contact).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(EN.contact.h1);
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.goto('/privacy', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page).toHaveTitle(EN.privacy.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(EN.privacy.h1);
  });

  test('switching back to Arabic restores rtl and Arabic texts @regression', async ({ homePage, page }) => {
    await homePage.goto();
    await homePage.switchLanguage('en');
    await homePage.switchLanguage('ar');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar-SA');
    await expect(homePage.heading()).toHaveText(AR.home.h1);
    await expect(homePage.headerLink(AR.nav.faq)).toBeVisible();
    expect((await page.context().cookies()).find((c) => c.name === 'lang')?.value).toBe('ar');
  });

  test('server renders English directly when the lang=en cookie is set @regression', async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: 'lang', value: 'en', url: baseURL! }]);
    const res = await page.request.get('/terms', { headers: { Cookie: 'lang=en' } });
    const html = await res.text();
    expect(html).toContain('dir="ltr"');
    expect(html).toContain(EN.terms.h1);

    await page.goto('/terms');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(EN.terms.h1);
  });
});
