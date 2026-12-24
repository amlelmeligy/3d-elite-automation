import { Locator, Page, expect } from '@playwright/test';
import { LandingBasePage } from './LandingBasePage';
import { AR, LANDING_ROUTES, VALID_CONTACT } from '../../data/landing';

const L = AR.contact.labels;

export class ContactPage extends LandingBasePage {
  readonly path = LANDING_ROUTES.contact;

  readonly form: Locator;
  readonly topic: Locator;
  readonly subject: Locator;
  readonly fullName: Locator;
  readonly shopName: Locator;
  readonly phone: Locator;
  readonly email: Locator;
  readonly message: Locator;
  readonly consent: Locator;
  readonly submit: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.locator('form', { has: page.getByRole('button', { name: AR.contact.submit }) });
    this.topic = page.getByRole('combobox', { name: L.topic });
    this.subject = page.getByLabel(L.subject, { exact: true });
    this.fullName = page.getByLabel(L.fullName, { exact: true });
    this.shopName = page.getByLabel(L.shopName, { exact: true });
    this.phone = page.getByLabel(L.phone, { exact: true });
    this.email = page.getByLabel(L.email, { exact: true });
    this.message = page.getByLabel(L.message, { exact: true });
    this.consent = page.getByRole('checkbox', { name: L.consent });
    this.submit = page.getByRole('button', { name: AR.contact.submit });
    this.successToast = page.getByText(AR.contact.success).first();
  }

  topicOptions(): Locator {
    return this.page.getByRole('option');
  }

  async openTopics() {
    await expect(async () => {
      if ((await this.topic.getAttribute('aria-expanded')) !== 'true') await this.topic.click();
      await expect(this.topicOptions().first()).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
  }

  async chooseTopic(label: string) {
    await this.openTopics();
    await this.page.getByRole('option', { name: label, exact: true }).click();
    await expect(this.topic).toContainText(label);
  }

  /** Error message element linked to a field via aria-describedby. */
  async errorOf(field: Locator): Promise<Locator> {
    const ids = (await field.getAttribute('aria-describedby'))?.split(/\s+/) ?? [];
    const id = ids.find((i) => i.endsWith('-error'));
    expect(id, 'field should reference its error message via aria-describedby').toBeTruthy();
    return this.page.locator(`[id="${id}"]`);
  }

  async expectFieldError(field: Locator, text: string) {
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(await this.errorOf(field)).toHaveText(text);
  }

  async fillValid(data = VALID_CONTACT) {
    await this.chooseTopic(data.topic.label);
    await this.fullName.fill(data.fullName);
    await this.shopName.fill(data.shopName);
    await this.typeSlowly(this.phone, data.phone);
    await this.email.fill(data.email);
    await this.message.fill(data.message);
    await this.consent.check();
  }
}
