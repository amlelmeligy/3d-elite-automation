import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

/** Filament login page of the admin dashboard (/auth/login). */
export class AdminLoginPage extends BasePage {
  static readonly path = '/auth/login';
  readonly title: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly revealPassword: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByRole('heading', { level: 1, name: 'مرحبًا بعودتك' });
    this.email = page.getByRole('textbox', { name: /البريد الإلكتروني/ });
    this.password = page.getByRole('textbox', { name: /كلمة المرور/ });
    this.submit = page.getByRole('button', { name: 'تسجيل الدخول' });
    this.revealPassword = page.getByRole('button', { name: 'عرض كلمة المرور' });
    this.error = page.locator('.fi-fo-field-wrp-error-message');
  }

  async goto() {
    await this.open(AdminLoginPage.path);
    await expect(this.submit).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  /** Native HTML5 validation message of an input ('' when valid). */
  validationMessage(input: Locator): Promise<string> {
    return input.evaluate((e) => (e as HTMLInputElement).validationMessage);
  }
}
