import { Locator, Page, expect } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

export type CustomerCard = { name: string; code: string; phone: string };

export class CustomersPage extends WebsitePage {
  readonly addButton: Locator;
  readonly search: Locator;
  readonly count: Locator;
  readonly cards: Locator;
  readonly table: Locator;
  readonly noResults: Locator;
  readonly dialog: AddCustomerDialog;

  constructor(page: Page) {
    super(page);
    this.addButton = page.getByRole('link', { name: 'إضافة عميل', exact: true });
    // Two searchboxes share this name (sidebar + page). The sidebar comes first in the DOM, the page search is the last one.
    this.search = page.getByRole('searchbox', { name: 'البحث عن عميل' }).last();
    this.count = page.getByText(/^\d+ عملاء?$|^نتيجة واحدة|^\d+ نتائج/);
    this.cards = page.getByRole('link', { name: /فتح الملف$/ });
    this.table = page.getByRole('table', { name: 'العملاء' });
    this.noResults = page.getByText('لا يوجد عميل مطابق');
    this.dialog = new AddCustomerDialog(page);
  }

  async goto(query = '') {
    await this.open('/dashboard/customers' + query);
    await expect(this.heading('العملاء')).toBeVisible();
  }

  /** Reads name / code / phone (digits only) from a customer card. */
  async readCard(card: Locator): Promise<CustomerCard> {
    const name = (await card.getByRole('heading', { level: 3 }).innerText()).trim();
    const meta = await card.getByText(/^كود/).innerText(); // "كود 1240 · ⁦0522 522 522⁩"
    const [codePart, phonePart] = meta.split('·');
    return { name, code: codePart.replace(/\D/g, ''), phone: phonePart.replace(/\D/g, '') };
  }

  /** Types a query and waits for the (debounced) search request and the ?q= URL update. */
  async searchFor(text: string) {
    const response = this.page.waitForResponse(
      (r) => r.url().includes('/employee/clients?') && new URL(r.url()).searchParams.get('search') === text,
    );
    await this.search.fill(text);
    expect((await response).status()).toBe(200);
    await expect(this.page).toHaveURL((url) => url.searchParams.get('q') === text);
  }
}

export class AddCustomerDialog {
  readonly root: Locator;
  readonly name: Locator;
  readonly phone: Locator;
  readonly code: Locator;
  readonly notes: Locator;
  readonly save: Locator;
  readonly cancel: Locator;
  readonly formAlert: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByRole('dialog', { name: 'إضافة عميل جديد' });
    this.name = this.root.getByRole('textbox', { name: 'الاسم' });
    this.phone = this.root.getByRole('textbox', { name: 'رقم الجوال' });
    this.code = this.root.getByRole('textbox', { name: 'كود العميل' });
    this.notes = this.root.getByRole('textbox', { name: 'ملاحظات' });
    this.save = this.root.getByRole('button', { name: 'حفظ العميل' });
    this.cancel = this.root.getByRole('button', { name: 'إلغاء' });
    this.formAlert = this.root.getByRole('alert');
  }

  async fill(name: string, phone: string) {
    await this.name.fill(name);
    await this.phone.click();
    await this.phone.fill('');
    await this.phone.pressSequentially(phone, { delay: 20 }); // masked input
  }

  error(text: string | RegExp): Locator {
    return this.root.getByText(text);
  }
}
