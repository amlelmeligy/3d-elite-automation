import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS, MESSAGES, WRITE_PREFIX } from '../../src/data/dashboard';

/** Flow 3 – Employees (admin): list, search, filter, view, edit (no save), create validation. */
test.describe('Dashboard employees', () => {
  test('list shows the expected columns and at least one employee @smoke', async ({ employees }) => {
    await employees.gotoList();
    await employees.table.expectColumns(COLUMNS.employees);
    await expect(employees.table.rows.first()).toBeVisible();
    await expect(employees.createButton()).toBeVisible();
  });

  test('every row shows a name and a Saudi phone number', async ({ employees }) => {
    await employees.gotoList();
    const names = await employees.table.columnTexts('الاسم');
    const phones = await employees.table.columnTexts('رقم الهاتف');
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).not.toBe('');
    for (const p of phones) expect(p).toMatch(/^\+9665\d{8}$/);
  });

  test('sessions column holds non-negative numbers', async ({ employees }) => {
    await employees.gotoList();
    for (const c of await employees.table.columnTexts('الجلسات')) expect(c).toMatch(/^\d+$/);
  });

  test('search by name narrows the list to matching employees', async ({ employees }) => {
    await employees.gotoList();
    const name = (await employees.table.columnTexts('الاسم'))[0];
    await employees.table.search(name);
    await expect(employees.table.rows.first()).toContainText(name);
    for (const n of await employees.table.columnTexts('الاسم')) expect(n).toContain(name);
  });

  test('search by phone digits finds the employee', async ({ employees }) => {
    await employees.gotoList();
    const phone = (await employees.table.columnTexts('رقم الهاتف'))[0];
    const digits = phone.slice(-7);
    await employees.table.search(digits);
    for (const p of await employees.table.columnTexts('رقم الهاتف')) expect(p).toContain(digits);
  });

  test('search with unknown text shows the empty state', async ({ employees }) => {
    await employees.gotoList();
    await employees.table.search('zzq-no-such-employee');
    await expect(employees.table.emptyState).toBeVisible();
    await expect(employees.table.rows).toHaveCount(0);
  });

  test('"active" filter: yes + no counts add up to the total', async ({ employees }) => {
    await employees.gotoList();
    const total = await employees.table.totalCount();
    await employees.table.openFilters();
    await employees.table.filterSelect('نشط').selectOption('1');
    await employees.table.applyFilters();
    const active = await employees.table.totalCount();
    await employees.table.openFilters();
    await employees.table.filterSelect('نشط').selectOption('0');
    await employees.table.applyFilters();
    const inactive = await employees.table.totalCount();
    expect(active + inactive).toBe(total);
  });

  test('view page shows the employee and session summary', async ({ employees, page }) => {
    await employees.gotoList();
    const name = (await employees.table.columnTexts('الاسم'))[0];
    await employees.openRowAction(name, 'عرض');
    await employees.expectHeading(name);
    await employees.expectBreadcrumbs('الموظفون', name, 'عرض');
    await expect(page.getByRole('heading', { name: 'ملخص الجلسات' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'آخر الجلسات' })).toBeVisible();
    await expect(employees.headerActions.getByRole('link', { name: 'تعديل' })).toBeVisible();
  });

  test('edit page loads with the current values (not saved)', async ({ employees }) => {
    await employees.gotoList();
    const name = (await employees.table.columnTexts('الاسم'))[0];
    const phone = (await employees.table.columnTexts('رقم الهاتف'))[0];
    await employees.openRowAction(name, 'تعديل');
    await employees.expectHeading(`تعديل ${name}`);
    await expect(employees.nameInput).toHaveValue(name);
    // input is masked ("051 234 5682"), list shows "+966512345682" → compare the last 8 digits
    await expect.poll(async () => (await employees.phoneInput.inputValue()).replace(/\D/g, '').slice(-8)).toBe(phone.replace(/\D/g, '').slice(-8));
    await expect(employees.languageSelect).not.toHaveValue('');
    await expect(employees.passwordInput).toHaveValue(''); // password is never pre-filled
    await expect(employees.saveSubmit()).toBeEnabled(); // present, never clicked
  });

  test.describe('create form', () => {
    // "create" must reach the server to get validation errors; with empty required fields nothing is stored.
    test.use({ allowedLivewireCalls: ['create'] });

    test('submitting empty shows required errors and creates nothing', async ({ employees, page }) => {
      await employees.gotoList();
      const before = await employees.table.totalCount();
      await employees.clickCreate();
      await expect(page).toHaveURL(/\/admin\/employees\/create$/);
      await expect(employees.languageSelect).not.toHaveValue(''); // has a default
      await employees.createSubmit().click();
      await expect(employees.fieldErrors()).toHaveText([MESSAGES.required('الاسم'), MESSAGES.required('رقم الهاتف'), MESSAGES.required('كلمة المرور')]);
      await expect(page).toHaveURL(/\/admin\/employees\/create$/);
      await employees.gotoList();
      expect(await employees.table.totalCount()).toBe(before);
    });
  });

  test('cancel on the create page returns to the list', async ({ employees, page }) => {
    await employees.gotoList();
    await employees.clickCreate();
    await expect(page).toHaveURL(/\/admin\/employees\/create$/);
    await employees.main.getByRole('button', { name: 'إلغاء', exact: true }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/admin\/employees$/);
  });

  test.describe('CRUD @write', () => {
    test.use({ allowedLivewireCalls: ['*'] });

    test('creates, edits and deletes an AT- employee', async ({ requireWrite, employees, page }) => {
      void requireWrite;
      const name = `${WRITE_PREFIX}Employee ${Date.now()}`;
      const phone = `5${String(Date.now()).slice(-8)}`;
      await employees.gotoCreate();
      await employees.nameInput.fill(name);
      await employees.phoneInput.fill(phone);
      await employees.passwordInput.fill(`At-${Date.now()}!x`);
      await employees.createSubmit().click();
      await expect(page).toHaveURL(/\/admin\/employees\/\d+(\/edit)?$/);

      await employees.gotoList();
      await employees.table.search(name);
      await expect(employees.table.rows).toHaveCount(1);

      await employees.openRowAction(name, 'تعديل');
      await employees.nameInput.fill(`${name} edited`);
      await employees.saveSubmit().click();
      await expect(page.getByText('تم الحفظ')).toBeVisible();

      // cleanup
      await employees.gotoList();
      await employees.table.search(name);
      const row = employees.table.rows.first();
      await row.getByRole('button', { name: /الإجراءات|actions/i }).or(row.locator('.fi-dropdown-trigger button')).first().click();
      await page.getByRole('button', { name: 'حذف', exact: true }).last().click();
      await page.locator('.fi-modal-window').getByRole('button', { name: /حذف|تأكيد/ }).last().click();
      await employees.table.search(name);
      await expect(employees.table.emptyState).toBeVisible();
    });
  });
});
