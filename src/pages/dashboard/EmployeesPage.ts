import { Locator, Page } from '@playwright/test';
import { ResourcePage } from './ResourcePage';

/** /admin/employees (Filament resource). */
export class EmployeesPage extends ResourcePage {
  constructor(page: Page) {
    super(page, { path: '/admin/employees', heading: 'الموظفون', createLabel: 'إضافة الموظفون' });
  }

  get nameInput(): Locator {
    return this.page.locator('#form\\.name');
  }
  get phoneInput(): Locator {
    return this.page.locator('#form\\.phone');
  }
  get emailInput(): Locator {
    return this.page.locator('#form\\.email');
  }
  get languageSelect(): Locator {
    return this.page.locator('#form\\.language');
  }
  get passwordInput(): Locator {
    return this.page.locator('#form\\.password');
  }
}
