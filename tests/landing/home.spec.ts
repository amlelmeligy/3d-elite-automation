import { test, expect } from '../../src/fixtures/landing';
import { env } from '../../src/config/env';
import { AR, HOME_SECTIONS, LANDING_API } from '../../src/data/landing';

test.describe('Home page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('renders the hero with title, badge and both CTAs @smoke', async ({ homePage }) => {
    await expect(homePage.heading()).toHaveText(AR.home.h1);
    await expect(homePage.hero.getByText(AR.home.badge)).toBeVisible();
    await expect(homePage.heroContactCta).toBeVisible();
    await expect(homePage.heroContactCta).toHaveAttribute('href', '/contact');
    await expect(homePage.heroHowItWorksCta).toBeVisible();
    await expect(homePage.heroHowItWorksCta).toHaveAttribute('href', '/#how-it-works');
  });

  test('footer shows privacy, terms and contact links @smoke', async ({ homePage }) => {
    await expect(homePage.footerLink(AR.footer.privacy)).toHaveAttribute('href', '/privacy');
    await expect(homePage.footerLink(AR.footer.terms)).toHaveAttribute('href', '/terms');
    await expect(homePage.footerLink(AR.footer.contact)).toHaveAttribute('href', '/contact');
    await expect(homePage.footer.getByText(/© \d{4} 3D ELITE/)).toBeVisible();
  });

  test('header navigation lists the section anchors and the staff login @regression', async ({ homePage }) => {
    for (const id of HOME_SECTIONS) {
      await expect(homePage.headerLink(AR.nav[id])).toHaveAttribute('href', `/#${id}`);
    }
    await expect(homePage.headerLink(AR.staffLogin)).toHaveAttribute('href', '/login');
    await expect(homePage.langToggle()).toHaveText(AR.langToggleText);
    await expect(homePage.header.getByRole('link', { name: AR.homeLogo })).toHaveAttribute('href', '/');
  });

  for (const id of HOME_SECTIONS) {
    test(`header anchor "${id}" scrolls to its section @regression`, async ({ homePage, page }) => {
      await homePage.headerLink(AR.nav[id]).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(homePage.sectionHeading(id)).toBeInViewport();
    });
  }

  test('hero "see how it works" CTA scrolls to the how-it-works section @regression', async ({ homePage, page }) => {
    await homePage.heroHowItWorksCta.click();
    await expect(page).toHaveURL(/#how-it-works$/);
    await expect(homePage.sectionHeading('how-it-works')).toBeInViewport();
  });

  test('hero "contact us" CTA opens the contact page @regression', async ({ homePage, page }) => {
    await homePage.heroContactCta.click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR.contact.h1);
  });

  test('"how it works" shows 4 steps and selecting a step activates it @regression', async ({ homePage }) => {
    await expect(homePage.sectionHeading('how-it-works')).toHaveText(AR.home.howItWorksTitle);
    for (const title of AR.home.steps) await expect(homePage.step(title)).toHaveCount(1);
    await expect(homePage.step(AR.home.steps[0])).toHaveAttribute('aria-pressed', 'true');

    await homePage.selectStep(AR.home.steps[2]);
    await expect(homePage.step(AR.home.steps[0])).toHaveAttribute('aria-pressed', 'false');
    await homePage.selectStep(AR.home.steps[3]);
    await expect(homePage.step(AR.home.steps[2])).toHaveAttribute('aria-pressed', 'false');
  });

  test('features section shows its title and the 4 feature cards @regression', async ({ homePage }) => {
    const features = homePage.section('features');
    await features.scrollIntoViewIfNeeded();
    await expect(homePage.sectionHeading('features')).toHaveText(AR.home.featuresTitle);
    for (const card of AR.home.featureCards) {
      await expect(features.getByRole('heading', { level: 3, name: card })).toBeVisible();
    }
  });

  test('employees section links to the staff login @regression', async ({ homePage }) => {
    const employees = homePage.section('employees');
    await employees.scrollIntoViewIfNeeded();
    await expect(homePage.sectionHeading('employees')).toHaveText(AR.home.employeesTitle);
    await expect(employees.getByRole('link', { name: AR.staffLogin })).toHaveAttribute('href', '/login');
  });

  test('FAQ lists the same questions as the /faqs API @regression', async ({ homePage, request }) => {
    const res = await request.get(`${env.apiUrl}${LANDING_API.faqs}`, { headers: { Accept: 'application/json', 'Accept-Language': 'ar' } });
    expect(res.ok()).toBeTruthy();
    const questions: string[] = (await res.json()).data.faqs.map((f: { question: string }) => f.question.trim());
    expect(questions.length).toBeGreaterThan(0);

    await homePage.section('faq').scrollIntoViewIfNeeded();
    await expect(homePage.sectionHeading('faq')).toHaveText(AR.home.faqTitle);
    await expect(homePage.faqQuestions()).toHaveText(questions);
  });

  test('FAQ accordion: first item open by default, opening another closes it, items can be collapsed @regression', async ({ homePage }) => {
    await homePage.section('faq').scrollIntoViewIfNeeded();
    const items = await homePage.faqQuestions().allTextContents();
    expect(items.length).toBeGreaterThanOrEqual(2);
    const [first, second] = items.map((t) => t.trim());

    await expect(homePage.faqQuestion(first)).toHaveAttribute('aria-expanded', 'true');
    await expect(homePage.faqAnswer(first)).toBeVisible();

    await homePage.setFaq(second, true);
    await expect(homePage.faqAnswer(second)).toBeVisible();
    await expect(homePage.faqQuestion(first)).toHaveAttribute('aria-expanded', 'false');
    await expect(homePage.faqAnswer(first)).toBeHidden();

    await homePage.setFaq(second, false);
    await expect(homePage.faqAnswer(second)).toBeHidden();
  });

  test('closing CTA section links to contact and staff login @regression', async ({ homePage }) => {
    await homePage.ctaSection.scrollIntoViewIfNeeded();
    await expect(homePage.ctaSection.getByRole('heading', { level: 2 })).toHaveText(AR.home.ctaTitle);
    await expect(homePage.ctaSection.getByRole('link', { name: AR.home.ctaContact })).toHaveAttribute('href', '/contact');
    await expect(homePage.ctaSection.getByRole('link', { name: AR.staffLogin })).toHaveAttribute('href', '/login');
  });

  test('page loads without console errors or failed same-origin requests @regression', async ({ page, homePage }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const failed: string[] = [];
    page.on('response', (r) => {
      if (r.status() >= 400 && r.url().startsWith(new URL(page.url()).origin)) failed.push(`${r.status()} ${r.url()}`);
    });
    await homePage.goto();
    await page.mouse.wheel(0, 6000); // scroll to trigger lazily loaded sections/images
    await expect(homePage.ctaSection).toBeVisible();
    expect(errors, 'console errors').toEqual([]);
    expect(failed, 'failed requests').toEqual([]);
  });
});
