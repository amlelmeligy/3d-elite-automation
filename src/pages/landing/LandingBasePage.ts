import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';
import { AR, EN } from '../../data/landing';

/** Shared header / footer / language / mobile-menu helpers for every public landing page. */
export abstract class LandingBasePage extends BasePage {
  abstract readonly path: string;

  readonly header: Locator;
  readonly footer: Locator;
  readonly mobileMenuButton: Locator;
  readonly mobileMenu: Locator;

  constructor(page: Page) {
    super(page);
    this.header = page.getByRole('banner');
    this.footer = page.getByRole('contentinfo');
    this.mobileMenuButton = page.getByRole('button', { name: new RegExp(`${AR.openMenu}|Open menu`) });
    this.mobileMenu = page.getByRole('dialog');
  }

  /** Opens this page and waits for the Nuxt app to be mounted (hydrated). */
  async goto() {
    await this.open(this.path);
    await this.waitForHydration();
  }

  async waitForHydration() {
    await this.page.waitForFunction(() => !!(document.querySelector('#__nuxt') as any)?.__vue_app__);
  }

  /** Language toggle in the header (shows "EN" in Arabic mode, "ع" in English mode). */
  langToggle(): Locator {
    return this.header.getByRole('button', { name: new RegExp(`${AR.langToggle}|${EN.langToggle}`) });
  }

  /** Switches the UI language through the visible toggle and waits for <html dir> to flip. */
  async switchLanguage(to: 'en' | 'ar') {
    const html = this.page.locator('html');
    const toggle = this.langToggle();
    // The toggle is a client-side action: retry the click once if hydration swallowed it.
    await expect(async () => {
      if ((await html.getAttribute('dir')) !== (to === 'en' ? 'ltr' : 'rtl')) await toggle.click();
      await expect(html).toHaveAttribute('dir', to === 'en' ? 'ltr' : 'rtl', { timeout: 3_000 });
    }).toPass({ timeout: 15_000 });
  }

  /** Desktop header link (anchors + staff login). */
  headerLink(name: string | RegExp): Locator {
    return this.header.getByRole('link', { name, exact: typeof name === 'string' });
  }

  footerLink(name: string | RegExp): Locator {
    return this.footer.getByRole('link', { name, exact: typeof name === 'string' });
  }

  async openMobileMenu() {
    await expect(async () => {
      if (!(await this.mobileMenu.isVisible())) await this.mobileMenuButton.click();
      await expect(this.mobileMenu).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 15_000 });
  }

  async closeMobileMenu() {
    await this.mobileMenu.getByRole('button', { name: new RegExp(`${AR.closeMenu}|Close menu`) }).click();
    await expect(this.mobileMenu).toBeHidden();
  }

  /** Width the document overflows the viewport by (0 = no horizontal scroll). */
  async horizontalOverflow(): Promise<number> {
    return this.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  }

  /** Reads <head> SEO data. */
  async seo() {
    return this.page.evaluate(() => {
      const meta = (sel: string) => document.querySelector<HTMLMetaElement>(sel)?.content ?? null;
      return {
        title: document.title,
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        description: meta('meta[name="description"]'),
        robots: meta('meta[name="robots"]'),
        viewport: meta('meta[name="viewport"]'),
        ogTitle: meta('meta[property="og:title"]'),
        ogDescription: meta('meta[property="og:description"]'),
        ogType: meta('meta[property="og:type"]'),
        ogImage: meta('meta[property="og:image"]'),
        ogUrl: meta('meta[property="og:url"]'),
        twitterCard: meta('meta[name="twitter:card"]'),
        canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? null,
        hreflangs: [...document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')].map((l) => l.hreflang),
        h1Count: document.querySelectorAll('h1').length,
      };
    });
  }
}
