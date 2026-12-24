import { Locator, Page } from '@playwright/test';
import { ResourcePage } from './ResourcePage';

/** /admin/clients (Filament resource with a measurement-sessions relation table). */
export class ClientsPage extends ResourcePage {
  constructor(page: Page) {
    super(page, { path: '/admin/clients', heading: 'العملاء', createLabel: 'إضافة العميل' });
  }

  get nameInput(): Locator {
    return this.page.locator('#form\\.name');
  }
  get codeInput(): Locator {
    return this.page.locator('#form\\.code');
  }
  get phoneInput(): Locator {
    return this.page.locator('#form\\.phone');
  }
  get notesInput(): Locator {
    return this.page.locator('#form\\.notes');
  }
}
