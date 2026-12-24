import { test, expect } from '../../src/fixtures/landing';
import { AR } from '../../src/data/landing';

for (const kind of ['privacy', 'terms'] as const) {
  test.describe(`Legal page: ${kind}`, () => {
    test.beforeEach(async ({ privacyPage, termsPage }) => {
      await (kind === 'privacy' ? privacyPage : termsPage).goto();
    });

    test(`renders the ${kind} heading and title @smoke`, async ({ page }) => {
      await expect(page).toHaveTitle(AR[kind].title);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR[kind].h1);
      // numbered content sections are rendered (the TOC box is collapsed on mobile)
      await expect(page.locator('[id="section-1"]')).toBeAttached();
    });

    test(`table of contents links to every numbered section @regression`, async ({ privacyPage, termsPage }) => {
      const legal = kind === 'privacy' ? privacyPage : termsPage;
      const links = legal.tocLinks();
      await expect(links).toHaveCount(8);
      const titles = (await links.allInnerTexts()).map((t) => t.split('/').pop()!.trim());
      for (const [i, title] of titles.entries()) {
        expect(title.length).toBeGreaterThan(0);
        await expect(legal.section(i + 1)).toHaveCount(1);
        await expect(legal.page.getByRole('heading', { level: 2, name: title, exact: true })).toBeVisible();
      }
    });

    test(`clicking a TOC entry scrolls to that section @regression`, async ({ privacyPage, termsPage, page }) => {
      const legal = kind === 'privacy' ? privacyPage : termsPage;
      await legal.tocLinks().nth(5).click();
      await expect(page).toHaveURL(new RegExp(`/${kind}#section-6$`));
      await expect(legal.section(6).getByRole('heading').first()).toBeInViewport();
    });

    test(`help box links to the contact page @regression`, async ({ page }) => {
      const help = page.getByRole('heading', { level: 2, name: AR.legal.help });
      await help.scrollIntoViewIfNeeded();
      await expect(help).toBeVisible();
      await page.getByRole('main').getByRole('link', { name: AR.legal.contactLink, exact: true }).click();
      await expect(page).toHaveURL(/\/contact$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.contact.h1);
    });

    test(`breadcrumb links back to home @regression`, async ({ page }) => {
      await page.getByRole('main').getByRole('link', { name: AR.contact.breadcrumbHome, exact: true }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.home.h1);
    });
  });
}

test.describe('Footer links', () => {
  const targets = [
    { name: AR.footer.privacy, url: /\/privacy$/, h1: AR.privacy.h1 },
    { name: AR.footer.terms, url: /\/terms$/, h1: AR.terms.h1 },
    { name: AR.footer.contact, url: /\/contact$/, h1: AR.contact.h1 },
  ];
  for (const t of targets) {
    test(`footer "${t.name}" navigates to its page @smoke`, async ({ homePage, page }) => {
      await homePage.goto();
      await homePage.footerLink(t.name).click();
      await expect(page).toHaveURL(t.url);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(t.h1);
    });
  }

  test('footer logo returns to home from a legal page @regression', async ({ termsPage, page }) => {
    await termsPage.goto();
    await termsPage.footer.getByRole('link').first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.home.h1);
  });
});
