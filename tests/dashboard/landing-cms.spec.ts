import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS } from '../../src/data/dashboard';

/**
 * Flow 8 – Landing CMS & communication: landing sections, pages, FAQs, contact messages, notifications.
 * READ ONLY: edit pages are opened but never saved, nothing is deleted, no notification is sent.
 */
test.describe('Dashboard landing CMS', () => {
  test('landing sections list renders and an edit page loads its texts (not saved)', async ({ resource, page }) => {
    const sections = resource({ path: '/admin/landing/landing-cores', heading: 'أقسام الصفحة التعريفية' });
    await sections.gotoList();
    await sections.table.expectColumns(COLUMNS.landingSections);
    expect(await sections.table.rows.count()).toBeGreaterThan(0);
    const type = (await sections.table.columnTexts('نوع القسم'))[0];
    await sections.openRowAction(type, 'تعديل');
    await sections.expectHeading('تعديل أقسام الصفحة التعريفية');
    await expect(page.locator('[id="form.core_type"]')).not.toHaveValue('');
    await expect(page.locator('[id="form.page"]')).not.toHaveValue('');
    await expect(page.getByRole('button', { name: 'النصوص' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'الصور' })).toBeVisible();
    await expect(sections.saveSubmit()).toBeVisible(); // never clicked
  });

  test('landing sections list has no create or delete action', async ({ resource }) => {
    const sections = resource({ path: '/admin/landing/landing-cores', heading: 'أقسام الصفحة التعريفية' });
    await sections.gotoList();
    await expect(sections.page.getByRole('link', { name: /^إضافة/ })).toHaveCount(0);
    await expect(sections.table.rows.getByRole('button', { name: 'حذف' })).toHaveCount(0);
  });

  test('pages list renders and the edit wizard loads the page titles (not saved)', async ({ resource, page }) => {
    const pages = resource({ path: '/admin/pages', heading: 'الصفحات' });
    await pages.gotoList();
    await pages.table.expectColumns(COLUMNS.pages);
    const title = (await pages.table.columnTexts('عنوان'))[0];
    await pages.openRowAction(title, 'تعديل');
    await pages.expectHeading(`تعديل ${title}`);
    await expect(page.locator('[id="form.title.ar"]')).toHaveValue(title);
    await expect(page.locator('[id="form.title.en"]')).not.toHaveValue('');
    await expect(page.getByRole('button', { name: 'تفاصيل الصفحة' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'محركات البحث' })).toBeVisible();
  });

  test('FAQs list renders with question, answer, placement and active columns', async ({ resource }) => {
    const faqs = resource({ path: '/admin/faqs', heading: 'الأسئلة الشائعة' });
    await faqs.gotoList();
    await faqs.table.expectColumns(COLUMNS.faqs);
    expect(await faqs.table.rows.count()).toBeGreaterThan(0);
    for (const p of await faqs.table.columnTexts('يظهر في')) expect(p).toMatch(/^(الصفحة التعريفية فقط|داخل موقع القياس فقط|كلاهما)$/);
  });

  test('FAQs placement filter "داخل موقع القياس فقط" returns only site FAQs', async ({ resource }) => {
    const faqs = resource({ path: '/admin/faqs', heading: 'الأسئلة الشائعة' });
    await faqs.gotoList();
    const expected = (await faqs.table.columnTexts('يظهر في')).filter((p) => p === 'داخل موقع القياس فقط').length;
    await faqs.table.openFilters();
    await faqs.table.filterSelect('يظهر في').selectOption('site');
    await faqs.table.applyFilters();
    for (const p of await faqs.table.columnTexts('يظهر في').catch(() => [])) expect(p).toBe('داخل موقع القياس فقط');
    expect(await faqs.table.totalCount()).toBe(expected);
  });

  test('FAQs placement filter offers every placement used in the list', async ({ resource }) => {
    // Known issue: the list shows FAQs with placement "كلاهما" (both), but the "يظهر في" filter only offers
    // الكل / الصفحة التعريفية فقط / داخل موقع القياس فقط – FAQs shown in both places can never be filtered.
    test.fail(true, 'Known issue: FAQ placement filter has no "كلاهما" option');
    const faqs = resource({ path: '/admin/faqs', heading: 'الأسئلة الشائعة' });
    await faqs.gotoList();
    const used = [...new Set(await faqs.table.columnTexts('يظهر في'))];
    await faqs.table.openFilters();
    const options = (await faqs.table.filterSelect('يظهر في').locator('option').allInnerTexts()).map((o) => o.trim());
    for (const u of used) expect(options, `filter option for "${u}"`).toContain(u);
  });

  test('FAQ edit page loads the question in both languages (not saved)', async ({ resource, page }) => {
    const faqs = resource({ path: '/admin/faqs', heading: 'الأسئلة الشائعة' });
    await faqs.gotoList();
    const question = (await faqs.table.columnTexts('السؤال'))[0];
    await faqs.openRowAction(question, 'تعديل');
    await faqs.expectHeading(`تعديل ${question}`);
    await expect(page.locator('[id="form.question.ar"]')).toHaveValue(question);
    await expect(page.locator('[id="form.question.en"]')).not.toHaveValue('');
    await expect(page.locator('[id="form.place"]')).not.toHaveValue('');
  });

  test('contact messages list renders with its columns and filters', async ({ resource }) => {
    const messages = resource({ path: '/admin/contact-us', heading: 'رسائل اتصل بنا' });
    await messages.gotoList();
    await messages.table.expectColumns(COLUMNS.contactMessages);
    await messages.table.openFilters();
    await expect(messages.table.filterSelect('الموضوع').locator('option')).toHaveText(['الكل', 'تجهيز حسابات فريق المحل', 'طريقة القياس بالصور أو بالشريط', 'مراجعة المقاسات واعتمادها', 'موضوع آخر']);
    await expect(messages.table.filterSelect('مقروءة')).toBeVisible();
  });

  test('an already-read contact message opens in a view modal', async ({ resource, page }) => {
    // Only already-read messages are opened, so viewing can never flip a message to "read".
    const messages = resource({ path: '/admin/contact-us', heading: 'رسائل اتصل بنا' });
    await messages.gotoList();
    await messages.table.openFilters();
    await messages.table.filterSelect('مقروءة').selectOption('1');
    await messages.table.applyFilters();
    test.skip((await messages.table.totalCount()) === 0, 'no read contact messages to open safely');
    const sender = (await messages.table.columnTexts('الاسم'))[0];
    await messages.table.rowAction(messages.table.rows.first(), 'عرض').click();
    const modal = page.locator('.fi-modal-window').filter({ visible: true });
    await expect(modal).toBeVisible();
    await expect(modal.getByRole('heading', { name: `عرض ${sender}` })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('notifications list renders recipient, title and sent-at', async ({ resource }) => {
    const notifications = resource({ path: '/admin/notification/notifications', heading: 'الإشعارات' });
    await notifications.gotoList();
    await notifications.table.expectColumns(COLUMNS.notifications);
    await expect(notifications.table.rows.first()).toBeVisible();
    for (const r of await notifications.table.columnTexts('المستلم')) expect(r).not.toBe('');
  });

  test('notifications create form opens (nothing sent)', async ({ resource, page }) => {
    const notifications = resource({ path: '/admin/notification/notifications', heading: 'الإشعارات' });
    await notifications.gotoList();
    await expect(notifications.createButton()).toBeVisible();
    await notifications.clickCreate();
    await expect(notifications.heading()).toBeVisible();
    await expect(page.locator('form').filter({ visible: true }).first()).toBeVisible();
  });
});
