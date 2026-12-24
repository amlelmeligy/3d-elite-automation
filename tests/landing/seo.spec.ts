import { test, expect } from '../../src/fixtures/landing';
import { HomePage } from '../../src/pages/landing/HomePage';
import { PUBLIC_PAGES } from '../../src/data/landing';

test.describe('SEO / meta', () => {
  for (const p of PUBLIC_PAGES) {
    test(`${p.name}: title, description, lang, robots and Open Graph tags @regression`, async ({ page }) => {
      const res = await page.goto(p.path, { waitUntil: 'networkidle' });
      expect(res?.status()).toBe(200);
      const seo = await new HomePage(page).seo();

      expect(seo.title).toBe(p.title);
      expect(seo.lang).toBe('ar-SA');
      expect(seo.dir).toBe('rtl');
      expect(seo.viewport).toContain('width=device-width');
      expect(seo.robots).toContain('index');
      expect(seo.robots).not.toContain('noindex');

      expect(seo.description?.length ?? 0, 'meta description length').toBeGreaterThan(30);
      expect(seo.description!.length, 'meta description should stay under ~160 chars').toBeLessThanOrEqual(200);
      expect(seo.ogTitle).toBe(seo.title);
      expect(seo.ogDescription).toBe(seo.description);
      expect(seo.ogType).toBe(p.ogType);
      expect(seo.twitterCard).toMatch(/^summary/);
      expect(seo.h1Count, 'exactly one h1').toBe(1);
    });
  }

  test('home page has a reachable Open Graph image @regression', async ({ page, request }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const { ogImage, twitterCard } = await new HomePage(page).seo();
    expect(ogImage).toMatch(/^https:\/\//);
    expect(twitterCard).toBe('summary_large_image');
    const img = await request.get(ogImage!);
    expect(img.status()).toBe(200);
    expect(img.headers()['content-type']).toMatch(/^image\//);
  });

  test('every public page declares a canonical URL and og:url @regression', async ({ page }) => {
    // Known issue: no <link rel="canonical"> and no og:url on any public page (/, /contact, /privacy, /terms).
    // Search engines may index duplicates (e.g. /?utm=…, trailing slash variants). Remove test.fail() once fixed.
    test.fail();
    for (const p of PUBLIC_PAGES) {
      await page.goto(p.path, { waitUntil: 'domcontentloaded' });
      const seo = await new HomePage(page).seo();
      expect.soft(seo.canonical, `${p.path} canonical`).toBeTruthy();
      expect.soft(seo.ogUrl, `${p.path} og:url`).toBeTruthy();
    }
  });

  test('bilingual pages declare hreflang alternates for ar / en @regression', async ({ page }) => {
    // Known issue: the site serves AR and EN on the same URL (cookie "lang"), with no hreflang alternates,
    // so the English version is invisible to search engines. Remove test.fail() once fixed.
    test.fail();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const { hreflangs } = await new HomePage(page).seo();
    expect(hreflangs).toEqual(expect.arrayContaining(['ar', 'en']));
  });
});
