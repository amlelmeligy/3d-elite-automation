import { test, expect } from '../../src/fixtures/website';
import { mockManualSession } from '../../src/utils/website-mocks';
import { FAKE_SESSION_ID, VALID_TAPE_VALUES, uniqueCustomer } from '../../src/data/website';

test.describe('New measurement – manual (tape)', () => {
  test('step 1 renders with client picker, disabled body fields and manual method preselected @smoke', async ({ newMeasurementPage: m }) => {
    await m.goto({ method: 'manual' });
    await expect(m.clientCombobox).toBeVisible();
    await expect(m.page.getByText('لم يتم اختيار عميل بعد.', { exact: false })).toBeVisible();
    await expect(m.height).toBeDisabled();
    await expect(m.weight).toBeDisabled();
    await expect(m.manualRadio).toBeChecked();
    await expect(m.stepLabel).toBeVisible();
    await expect(m.continueButton).toBeDisabled();
  });

  test('picks a client from the search results @regression', async ({ newMeasurementPage: m, employeeApi }) => {
    const client = await employeeApi.firstClient();
    test.skip(!client, 'No customers');
    await m.goto({ method: 'manual' });
    await m.pickClient(client!.name.split(' ')[0], new RegExp(client!.name));
    await expect(m.selectedClientBox).toContainText(client!.name);
    await expect(m.selectedClientBox).toContainText(`كود ${client!.code}`);
    await expect(m.height).toBeEnabled();
    await expect(m.continueButton).toHaveText(/متابعة إلى القياس اليدوي/);
    await m.changeClient.click();
    await expect(m.clientCombobox).toBeVisible();
  });

  test('preselects the client from ?customer= @regression', async ({ newMeasurementPage: m, employeeApi }) => {
    const client = await employeeApi.firstClient();
    test.skip(!client, 'No customers');
    await m.goto({ method: 'manual', customer: client!.id });
    await expect(m.selectedClientBox).toContainText(client!.name);
    await expect(m.height).toBeEnabled();
  });

  test('validates height (50–250 cm) and weight (10–300 kg) ranges @regression', async ({ newMeasurementPage: m, employeeApi, blockedWrites }) => {
    const client = await employeeApi.firstClient();
    test.skip(!client, 'No customers');
    await m.goto({ method: 'manual', customer: client!.id });
    await m.fillBody('20', '500');
    await m.continueButton.click();
    await expect(m.formAlert).toHaveText('أكمل البيانات المطلوبة قبل المتابعة.');
    await expect(m.page.getByText('أدخل طولًا بين 50 و250 سم.')).toBeVisible();
    await expect(m.page.getByText('أدخل وزنًا بين 10 و300 كجم.')).toBeVisible();
    await expect(m.height).toHaveAttribute('aria-invalid', 'true');
    await m.fillBody('251', '9');
    await m.continueButton.click();
    await expect(m.page.getByText('أدخل طولًا بين 50 و250 سم.')).toBeVisible();
    await expect(m.page.getByText('أدخل وزنًا بين 10 و300 كجم.')).toBeVisible();
    expect(blockedWrites).toEqual([]); // no session was started
  });

  test('cancel link returns to the home page @regression', async ({ newMeasurementPage: m, page }) => {
    await m.goto({ method: 'manual' });
    await page.getByRole('link', { name: 'إلغاء' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('full manual flow: values, range warnings, approve dialog and locked result @mocked', async ({ newMeasurementPage: m, sessionDetailsPage: s, employeeApi, page, blockedWrites }) => {
    const client = await employeeApi.firstClient();
    test.skip(!client, 'No customers');
    const calls = await mockManualSession(page, client!);

    // Step 1 -> mocked POST /employee/sessions/manual
    await m.goto({ method: 'manual', customer: client!.id });
    await m.fillBody('175', '80');
    await m.continueButton.click();
    await expect(page).toHaveURL(new RegExp(`/dashboard/sessions/${FAKE_SESSION_ID}$`));
    expect(calls.create[0].body).toEqual({ client_id: client!.id, height_cm: 175, weight_kg: 80 });

    // Values step: all 6 required, approve disabled
    await expect(s.badge('جاهزة للمراجعة')).toBeVisible();
    await expect(s.values.getByRole('textbox')).toHaveCount(6);
    await expect(s.valueItem('طول الكم').getByText('المدى 35–75 سم · مطلوب').first()).toBeVisible();
    await expect(s.approveButton).toBeDisabled();
    await expect(page.getByText('التنبيهات: 6')).toBeVisible();

    // Fill values with one out-of-range value
    for (const [label, value] of Object.entries(VALID_TAPE_VALUES)) {
      await s.valueInput(label).fill(String(label === 'طول الكم' ? 90 : value));
    }
    await s.valueInput('الوسط').press('Tab');
    await expect(s.valueItem('طول الكم').getByText('خارج الحد المحدد. صحّح القيمة أو أكّدها.').last()).toBeVisible(); // first match is the sr-only help text, last is the visible hint
    await expect(page.getByRole('button', { name: 'تأكيد قيمة طول الكم' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'خارج الحد: طول الكم' })).toBeVisible();
    await expect(s.approveButton).toBeDisabled();

    // Fix it -> approve enabled
    await s.valueInput('طول الكم').fill(String(VALID_TAPE_VALUES['طول الكم']));
    await s.valueInput('طول الكم').press('Tab');
    await expect(page.getByText('كل المقاسات المطلوبة مكتملة')).toBeVisible();
    await expect(s.approveButton).toBeEnabled();
    await expect.poll(() => calls.values.length).toBeGreaterThan(0); // autosave (mocked PUT .../values)

    // Approve dialog: back closes it, confirm approves (mocked)
    await s.approveButton.click();
    await expect(s.approveDialog).toBeVisible();
    await s.approveDialog.getByRole('button', { name: 'رجوع' }).click();
    await expect(s.approveDialog).toBeHidden();
    expect(calls.approve).toHaveLength(0);
    await s.approveButton.click();
    await s.approveDialog.getByRole('button', { name: 'اعتماد الجلسة' }).click();
    await expect(s.lockedNote).toBeVisible();
    await expect(s.approvedPanel).toBeVisible();
    await expect(s.values.getByRole('textbox')).toHaveCount(0);
    expect(calls.approve).toHaveLength(1);
    expect(calls.approve[0].body.values).toHaveLength(6);
    expect(blockedWrites).toEqual([]); // every write went to a mock
  });

  test.describe('real write', () => {
    test.use({ writeGuard: false });

    test('starts a real manual session for a new AT- customer and saves values (no approval) @write', async ({ requireWrite, customersPage, newMeasurementPage: m, sessionDetailsPage: s, page }) => {
      // Creates real data: an AT- customer + a manual session left in "ready for review". Approving is forbidden by the safety rules.
      const c = uniqueCustomer();
      await customersPage.goto('?add=1');
      await customersPage.dialog.fill(c.name, c.phone);
      await customersPage.dialog.save.click();
      await customersPage.expectToast('تم حفظ العميل');
      await m.goto({ method: 'manual' });
      await m.pickClient(c.phone, new RegExp(c.name));
      await m.fillBody('175', '80');
      await m.continueButton.click();
      await expect(page).toHaveURL(/\/dashboard\/sessions\/\d+$/);
      for (const [label, value] of Object.entries(VALID_TAPE_VALUES)) await s.valueInput(label).fill(String(value));
      await s.valueInput('الوسط').press('Tab');
      await expect(s.approveButton).toBeEnabled();
    });
  });
});
