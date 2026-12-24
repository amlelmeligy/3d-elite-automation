import { Locator, Page, expect } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

export class AccountPage extends WebsitePage {
  readonly personal: Locator;
  readonly name: Locator;
  readonly phone: Locator;
  readonly passwordForm: Locator;
  readonly currentPassword: Locator;
  readonly newPassword: Locator;
  readonly confirmPassword: Locator;
  readonly savePassword: Locator;
  readonly passwordAlert: Locator;
  readonly languageGroup: Locator;
  readonly arabic: Locator;
  readonly english: Locator;

  constructor(page: Page) {
    super(page);
    this.personal = page.getByRole('region', { name: 'البيانات الشخصية' });
    this.name = this.personal.getByRole('textbox', { name: 'الاسم' });
    this.phone = this.personal.getByRole('textbox', { name: 'رقم الجوال' });
    this.passwordForm = page.getByRole('form', { name: 'تغيير كلمة المرور' });
    this.currentPassword = this.passwordForm.getByRole('textbox', { name: 'كلمة المرور الحالية' });
    this.newPassword = this.passwordForm.getByRole('textbox', { name: 'كلمة المرور الجديدة' });
    this.confirmPassword = this.passwordForm.getByRole('textbox', { name: 'تأكيد كلمة المرور' });
    this.savePassword = this.passwordForm.getByRole('button', { name: 'حفظ كلمة المرور' });
    this.passwordAlert = this.passwordForm.getByRole('alert');
    this.languageGroup = page.getByRole('group', { name: /^(اللغة|Language)$/ });
    this.arabic = this.languageGroup.getByRole('button', { name: 'العربية' });
    this.english = this.languageGroup.getByRole('button', { name: 'English' });
  }

  async goto() {
    await this.open('/dashboard/account');
    await expect(this.heading('حسابي')).toBeVisible();
  }

  async fillPasswords(current: string, next: string, confirm: string) {
    await this.currentPassword.fill(current);
    await this.newPassword.fill(next);
    await this.confirmPassword.fill(confirm);
  }
}
