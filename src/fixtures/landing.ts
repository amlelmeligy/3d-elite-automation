import { test as base, expect } from './index';
import { HomePage } from '../pages/landing/HomePage';
import { ContactPage } from '../pages/landing/ContactPage';
import { LegalPage } from '../pages/landing/LegalPage';
import { NotFoundPage } from '../pages/landing/NotFoundPage';
import { blockApiWrites } from '../utils/landing-mocks';

type LandingFixtures = {
  homePage: HomePage;
  contactPage: ContactPage;
  privacyPage: LegalPage;
  termsPage: LegalPage;
  notFoundPage: NotFoundPage;
};

export const test = base.extend<LandingFixtures>({
  // Safety: every page used by a landing test blocks non-GET calls to the live API.
  // Tests that need a write (contact submit) register a mock route, which takes precedence.
  page: async ({ page }, use) => {
    await blockApiWrites(page);
    await use(page);
  },
  homePage: async ({ page }, use) => use(new HomePage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  privacyPage: async ({ page }, use) => use(new LegalPage(page, 'privacy')),
  termsPage: async ({ page }, use) => use(new LegalPage(page, 'terms')),
  notFoundPage: async ({ page }, use) => use(new NotFoundPage(page)),
});

export { expect };
