import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class LoginPage extends BasePage {
  readonly phone: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly languageToggle: Locator;

  constructor(page: Page) {
    super(page);
    this.phone = page.getByRole('textbox', { name: 'رقم الجوال' });
    this.password = page.getByRole('textbox', { name: 'كلمة المرور' });
    this.submit = page.getByRole('button', { name: 'دخول' });
    this.languageToggle = page.getByRole('button', { name: 'التحويل إلى الإنجليزية' });
  }

  async goto() {
    await this.open('/login'); // networkidle = Nuxt hydrated, otherwise typed chars are lost
    await expect(this.submit).toBeEnabled();
  }

  /** Phone is a masked input: fill() does not trigger the mask, so type it. */
  async login(phone: string, password: string) {
    if (phone) await this.typeSlowly(this.phone, phone);
    if (password) await this.password.fill(password);
    await this.submit.click();
  }

  formError(text: string | RegExp): Locator {
    return this.page.getByRole('main').getByText(text);
  }
}
