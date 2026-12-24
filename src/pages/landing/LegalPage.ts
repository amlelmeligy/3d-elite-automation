import { Locator, Page } from '@playwright/test';
import { LandingBasePage } from './LandingBasePage';
import { AR, LANDING_ROUTES } from '../../data/landing';

/** Privacy policy and Terms & conditions share the same layout (TOC + numbered sections + help box). */
export class LegalPage extends LandingBasePage {
  readonly path: string;
  readonly h1Text: string;
  readonly toc: Locator;
  readonly helpBox: Locator;

  constructor(page: Page, readonly kind: 'privacy' | 'terms') {
    super(page);
    this.path = LANDING_ROUTES[kind];
    this.h1Text = AR[kind].h1;
    this.toc = page.locator('nav, aside, section, div', { has: page.getByRole('heading', { name: AR.legal.toc }) }).last();
    this.helpBox = page.locator('section, div', { has: page.getByRole('heading', { name: AR.legal.help }) }).last();
  }

  /** TOC links ("01 / نطاق السياسة" → /privacy#section-1). */
  tocLinks(): Locator {
    return this.page.locator(`a[href^="${this.path}#section-"]`);
  }

  sectionHeadings(): Locator {
    return this.page.getByRole('heading', { level: 2 });
  }

  section(n: number): Locator {
    return this.page.locator(`[id="section-${n}"]`);
  }
}
