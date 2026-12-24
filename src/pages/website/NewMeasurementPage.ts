import { Locator, Page, expect } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

/** Step 1 of the measurement wizard: /dashboard/measurements/new */
export class NewMeasurementPage extends WebsitePage {
  readonly clientCombobox: Locator;
  readonly selectedClient: Locator;
  readonly changeClient: Locator;
  /** Box showing the chosen client (name + code) next to the "تغيير العميل" button. */
  readonly selectedClientBox: Locator;
  readonly height: Locator;
  readonly weight: Locator;
  readonly smartRadio: Locator;
  readonly manualRadio: Locator;
  readonly consent: Locator;
  readonly continueButton: Locator;
  readonly stepLabel: Locator;
  readonly formAlert: Locator;
  readonly mobileOnlyNotice: Locator;

  constructor(page: Page) {
    super(page);
    this.clientCombobox = page.getByRole('combobox', { name: 'العميل' });
    this.selectedClient = page.getByRole('heading', { level: 2, name: 'العميل' });
    this.changeClient = page.getByRole('button', { name: 'تغيير العميل' });
    // innermost element that contains both the change button and the client code
    this.selectedClientBox = page.locator('div').filter({ has: this.changeClient }).filter({ hasText: /كود/ }).last();
    this.height = page.getByRole('textbox', { name: 'طول العميل' });
    this.weight = page.getByRole('textbox', { name: 'الوزن' });
    this.smartRadio = page.getByRole('radio', { name: 'قياس ذكي بالتصوير' });
    this.manualRadio = page.getByRole('radio', { name: 'قياس يدوي بالشريط' });
    this.consent = page.getByRole('checkbox', { name: 'العميل موافق على التصوير' });
    this.continueButton = page.getByRole('button', { name: /^متابعة/ });
    this.stepLabel = page.getByText(/^الخطوة 1 من 4/);
    this.formAlert = page.getByRole('main').getByRole('alert');
    this.mobileOnlyNotice = page.getByText(/التصوير يتم من متصفح الجوال فقط/);
  }

  async goto(params: { method?: 'smart' | 'manual'; customer?: number } = {}) {
    const q = new URLSearchParams();
    if (params.method) q.set('method', params.method);
    if (params.customer) q.set('customer', String(params.customer));
    await this.open('/dashboard/measurements/new' + (q.toString() ? `?${q}` : ''));
    await expect(this.heading('قياس جديد')).toBeVisible();
  }

  async pickClient(search: string, optionName: string | RegExp) {
    await this.clientCombobox.click();
    await this.clientCombobox.pressSequentially(search, { delay: 30 });
    await this.page.getByRole('option', { name: optionName }).first().click();
    await expect(this.changeClient).toBeVisible();
  }

  async fillBody(height: string, weight: string) {
    await this.height.fill(height);
    await this.weight.fill(weight);
  }

  /** The custom-styled checkbox is visually covered by its label, so click it with force. */
  async giveConsent() {
    await this.consent.click({ force: true });
    await expect(this.consent).toBeChecked();
  }
}
