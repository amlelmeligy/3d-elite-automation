import { test, expect } from '../../src/fixtures/landing';
import { env } from '../../src/config/env';
import { AR, CONTACT_TOPICS, LANDING_API, VALID_CONTACT } from '../../src/data/landing';
import { mockContactSubmit } from '../../src/utils/landing-mocks';

const E = AR.contact.errors;

test.describe('Contact page', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
  });

  test('renders the contact form with all fields @smoke', async ({ contactPage, page }) => {
    await expect(page).toHaveTitle(AR.contact.title);
    await expect(contactPage.heading()).toHaveText(AR.contact.h1);
    await expect(page.getByRole('heading', { name: AR.contact.formTitle })).toBeVisible();
    for (const field of [contactPage.topic, contactPage.fullName, contactPage.shopName, contactPage.phone, contactPage.email, contactPage.message]) {
      await expect(field).toBeVisible();
      await expect(field).toBeEditable();
    }
    await expect(contactPage.consent).not.toBeChecked();
    await expect(contactPage.submit).toBeEnabled();
    // email is the only optional field and is labelled as such
    await expect(page.getByText('اختياري', { exact: true }).first()).toBeVisible();
    await expect(contactPage.phone).toHaveAttribute('maxlength', '10');
    await expect(contactPage.phone).toHaveAttribute('inputmode', 'numeric');
  });

  test('breadcrumb links back to home @regression', async ({ page }) => {
    await page.getByRole('main').getByRole('link', { name: AR.contact.breadcrumbHome }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  // Topics are loaded from GET /landing/contact-topics during SSR (a direct page load makes no browser-side
  // call), so the UI is compared against the live API response instead of waiting for a network request.
  test('topics dropdown shows the topic labels returned by the API @regression', async ({ contactPage, request }) => {
    const res = await request.get(`${env.apiUrl}${LANDING_API.contactTopics}`, { headers: { Accept: 'application/json', 'Accept-Language': 'ar' } });
    expect(res.status()).toBe(200);
    const labels: string[] = (await res.json()).data.topics.map((t: { label: string }) => t.label);

    await contactPage.openTopics();
    await expect(contactPage.topicOptions()).toHaveText(labels);
  });

  test('topic values submitted by the form are the API topic values @regression', async ({ page, request }) => {
    const res = await request.get(`${env.apiUrl}${LANDING_API.contactTopics}`, { headers: { Accept: 'application/json' } });
    const values: string[] = (await res.json()).data.topics.map((t: { value: string }) => t.value);
    // the (visually hidden) native select backing the combobox carries the submitted values
    const optionValues = await page.locator('select[name="topic"] option').evaluateAll((os) =>
      os.map((o) => (o as HTMLOptionElement).value).filter(Boolean),
    );
    expect(optionValues).toEqual(values);
  });

  test('empty submit shows a required error on every required field and sends nothing @mocked @regression', async ({ contactPage, page }) => {
    const submit = await mockContactSubmit(page);
    await contactPage.submit.click();

    await contactPage.expectFieldError(contactPage.topic, E.topic);
    await contactPage.expectFieldError(contactPage.fullName, E.fullName);
    await contactPage.expectFieldError(contactPage.shopName, E.shopName);
    await contactPage.expectFieldError(contactPage.phone, E.phoneRequired);
    await contactPage.expectFieldError(contactPage.message, E.messageMin);
    await contactPage.expectFieldError(contactPage.consent, E.consent);
    // email is optional
    await expect(contactPage.email).not.toHaveAttribute('aria-invalid', 'true');
    expect(submit.requests).toHaveLength(0);
  });

  test('shows a format error for a too-short phone number @regression', async ({ contactPage }) => {
    await contactPage.typeSlowly(contactPage.phone, '12345');
    await contactPage.submit.click();
    await contactPage.expectFieldError(contactPage.phone, E.phoneInvalid);
  });

  test('shows a format error for a phone not starting with 05 @regression', async ({ contactPage }) => {
    await contactPage.typeSlowly(contactPage.phone, '0412345678');
    await contactPage.submit.click();
    await contactPage.expectFieldError(contactPage.phone, E.phoneInvalid);
  });

  test('phone field accepts at most 10 characters @regression', async ({ contactPage }) => {
    await contactPage.typeSlowly(contactPage.phone, '050000011199');
    await expect(contactPage.phone).toHaveValue('0500000111');
  });

  test('accepts a valid Saudi mobile number (no phone error) @regression', async ({ contactPage }) => {
    await contactPage.typeSlowly(contactPage.phone, VALID_CONTACT.phone);
    await contactPage.submit.click();
    await expect(contactPage.fullName).toHaveAttribute('aria-invalid', 'true'); // validation ran
    await expect(contactPage.phone).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('shows a format error for an invalid email @regression', async ({ contactPage }) => {
    await contactPage.email.fill('not-an-email');
    await contactPage.submit.click();
    await contactPage.expectFieldError(contactPage.email, E.emailInvalid);
  });

  test('requires a message of at least 10 characters @regression', async ({ contactPage }) => {
    await contactPage.message.fill('short');
    await contactPage.submit.click();
    await contactPage.expectFieldError(contactPage.message, E.messageMin);
  });

  test('selecting a topic clears its error @regression', async ({ contactPage }) => {
    await contactPage.submit.click();
    await contactPage.expectFieldError(contactPage.topic, E.topic);
    await contactPage.chooseTopic(CONTACT_TOPICS[1].label);
    await expect(contactPage.topic).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('choosing "other" topic reveals the subject field @regression', async ({ contactPage }) => {
    await expect(contactPage.subject).toHaveCount(0);
    await contactPage.chooseTopic(CONTACT_TOPICS[3].label);
    await expect(contactPage.subject).toBeVisible();
  });

  test('successful submit sends the expected payload, shows success and resets the form @mocked @smoke', async ({ contactPage, page }) => {
    const submit = await mockContactSubmit(page);
    await contactPage.fillValid();
    await contactPage.submit.click();

    await expect(contactPage.successToast).toBeVisible();
    expect(submit.requests).toHaveLength(1);
    expect(submit.lastBody()).toMatchObject({
      topic: VALID_CONTACT.topic.value,
      name: VALID_CONTACT.fullName,
      shop_name: VALID_CONTACT.shopName,
      phone: VALID_CONTACT.phone,
      email: VALID_CONTACT.email,
      message: VALID_CONTACT.message,
      consent: true,
    });
    // form is reset after success
    await expect(contactPage.fullName).toHaveValue('');
    await expect(contactPage.message).toHaveValue('');
    await expect(contactPage.consent).not.toBeChecked();
  });

  test('server error on submit shows an error and no success message @mocked @regression', async ({ contactPage, page }) => {
    const submit = await mockContactSubmit(page, { status: 500, body: { success: false, message: 'Server Error' } });
    await contactPage.fillValid();
    await contactPage.submit.click();

    await expect.poll(() => submit.requests.length).toBe(1);
    await expect(page.getByText(/خطأ|حدث خطأ|Server Error/).first()).toBeVisible();
    await expect(contactPage.successToast).toBeHidden();
    // user input is kept so they can retry
    await expect(contactPage.fullName).toHaveValue(VALID_CONTACT.fullName);
  });
});
