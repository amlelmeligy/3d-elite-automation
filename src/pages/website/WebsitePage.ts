import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

/** Shared shell of every logged-in employee page: top nav, account menu, language toggle, notifications, sidebars, toasts. */
export abstract class WebsitePage extends BasePage {
  readonly mainNav: Locator;
  readonly accountButton: Locator;
  readonly languageToggle: Locator;
  readonly notificationsButton: Locator;
  readonly customerAccess: Locator;
  readonly sidebarSearch: Locator;
  readonly todaySummary: Locator;
  readonly toasts: Locator;

  constructor(page: Page) {
    super(page);
    this.mainNav = page.getByRole('navigation', { name: 'التنقل الرئيسي' });
    this.accountButton = page.getByRole('button', { name: /حسابي$/ });
    this.languageToggle = page.getByRole('button', { name: 'التحويل إلى الإنجليزية' });
    this.notificationsButton = page.getByRole('button', { name: 'التنبيهات' });
    this.customerAccess = page.getByRole('complementary', { name: 'الوصول إلى العميل' });
    this.sidebarSearch = this.customerAccess.getByRole('searchbox', { name: 'البحث عن عميل' });
    this.todaySummary = page.getByRole('complementary', { name: 'ملخص اليوم' });
    this.toasts = page.getByRole('region', { name: /^الإشعارات \(F8\)/ });
  }

  navLink(name: 'الرئيسية' | 'العملاء' | 'قياس جديد' | 'الجلسات'): Locator {
    return this.mainNav.getByRole('link', { name, exact: true });
  }

  /** Opens the account menu (dialog) in the header. */
  async openAccountMenu(): Promise<Locator> {
    await this.accountButton.click();
    const menu = this.page.getByRole('dialog', { name: /حسابي$/ });
    await expect(menu).toBeVisible();
    return menu;
  }

  async expectToast(text: string | RegExp) {
    await expect(this.toasts.getByText(text).first()).toBeVisible();
  }

  async expectDirection(dir: 'rtl' | 'ltr') {
    await expect(this.page.locator('html')).toHaveAttribute('dir', dir);
  }
}
