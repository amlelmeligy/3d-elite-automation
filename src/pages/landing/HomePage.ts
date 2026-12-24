import { Locator, Page, expect } from '@playwright/test';
import { LandingBasePage } from './LandingBasePage';
import { AR, HomeSection, LANDING_ROUTES } from '../../data/landing';

export class HomePage extends LandingBasePage {
  readonly path = LANDING_ROUTES.home;

  readonly hero: Locator;
  readonly heroContactCta: Locator;
  readonly heroHowItWorksCta: Locator;
  readonly ctaSection: Locator;

  constructor(page: Page) {
    super(page);
    this.hero = page.locator('section', { has: page.locator('#hero-title') });
    this.heroContactCta = this.hero.getByRole('link', { name: AR.home.ctaContact });
    this.heroHowItWorksCta = this.hero.getByRole('link', { name: AR.home.ctaHowItWorks });
    this.ctaSection = page.locator('section', { has: page.locator('#cta-title') });
  }

  section(id: HomeSection): Locator {
    return this.page.locator(`section#${id}`);
  }

  sectionHeading(id: HomeSection): Locator {
    return this.page.locator(`#${id}-title`);
  }

  /** Visible "how it works" step button (the page renders a desktop and a mobile variant). */
  step(title: string): Locator {
    return this.section('how-it-works').getByRole('button', { name: title }).filter({ visible: true });
  }

  /**
   * Selects a step. Sections are lazily hydrated when they scroll into view, so the
   * first click can be swallowed – retry until aria-pressed flips.
   */
  async selectStep(title: string) {
    const step = this.step(title);
    await step.scrollIntoViewIfNeeded();
    await expect(async () => {
      if ((await step.getAttribute('aria-pressed')) !== 'true') await step.click();
      await expect(step).toHaveAttribute('aria-pressed', 'true', { timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
  }

  faqQuestion(question: string): Locator {
    return this.section('faq').getByRole('button', { name: question });
  }

  faqQuestions(): Locator {
    return this.section('faq').getByRole('button');
  }

  /** Answer region controlled by a FAQ trigger (labelled by its question). */
  faqAnswer(question: string): Locator {
    return this.section('faq').getByRole('region', { name: question });
  }

  /** Sets a FAQ item to open/closed (idempotent; tolerant to lazy hydration). */
  async setFaq(question: string, open: boolean) {
    const trigger = this.faqQuestion(question);
    await trigger.scrollIntoViewIfNeeded();
    const want = String(open);
    await expect(async () => {
      if ((await trigger.getAttribute('aria-expanded')) !== want) await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', want, { timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
  }
}
