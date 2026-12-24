import { test, expect } from '../../src/fixtures/landing';
import { AR } from '../../src/data/landing';

test.describe('404 / unknown route', () => {
  test('unknown route returns HTTP 404 with a "page not found" screen @smoke', async ({ notFoundPage, page }) => {
    const status = await notFoundPage.gotoUnknown();
    expect(status).toBe(404);
    await expect(page).toHaveTitle(AR.notFound.title);
    await expect(notFoundPage.heading()).toHaveText(AR.notFound.h1);
    await expect(notFoundPage.backHome).toBeVisible();
  });

  test('nested unknown route under an existing page also returns 404 @regression', async ({ notFoundPage }) => {
    const status = await notFoundPage.gotoUnknown('/contact/does/not/exist');
    expect(status).toBe(404);
    await expect(notFoundPage.heading()).toHaveText(AR.notFound.h1);
  });

  test('404 page is not indexable (robots noindex) @regression', async ({ notFoundPage }) => {
    await notFoundPage.gotoUnknown();
    const seo = await notFoundPage.seo();
    expect(seo.robots).toContain('noindex');
  });

  test('"back to home" button returns to the home page @regression', async ({ notFoundPage, page }) => {
    await notFoundPage.gotoUnknown();
    await notFoundPage.backHome.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.home.h1);
  });
});
