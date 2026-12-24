import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS, MESSAGES, WRITE_PREFIX } from '../../src/data/dashboard';
import { FilamentTable } from '../../src/pages/dashboard/FilamentTable';

/** Flow 4 – Clients (admin): list, search, filters, view with sessions relation, edit (no save), create validation. */
test.describe('Dashboard clients', () => {
  test('list shows the expected columns and clients @smoke', async ({ clients }) => {
    await clients.gotoList();
    await clients.table.expectColumns(COLUMNS.clients);
    await expect(clients.table.rows.first()).toBeVisible();
    await expect(clients.createButton()).toBeVisible();
    await expect(clients.page.getByRole('button', { name: 'تصدير', exact: true })).toBeVisible();
  });

  test('every row has a code, a name and a +966 phone', async ({ clients }) => {
    await clients.gotoList();
    for (const c of await clients.table.columnTexts('كود العميل')) expect(c).not.toBe('');
    for (const n of await clients.table.columnTexts('الاسم')) expect(n).not.toBe('');
    for (const p of await clients.table.columnTexts('رقم الهاتف')) expect(p).toMatch(/^\+966\d{9}$/);
  });

  for (const by of ['name', 'code', 'phone'] as const) {
    test(`search by ${by} finds the client`, async ({ clients }) => {
      await clients.gotoList();
      const column = { name: 'الاسم', code: 'كود العميل', phone: 'رقم الهاتف' }[by];
      const value = (await clients.table.columnTexts(column))[0];
      const query = by === 'phone' ? value.slice(-7) : value;
      await clients.table.search(query);
      const values = await clients.table.columnTexts(column);
      expect(values.length).toBeGreaterThan(0);
      for (const v of values) expect(v).toContain(query);
    });
  }

  test('search with unknown text shows the empty state', async ({ clients }) => {
    await clients.gotoList();
    await clients.table.search('zzq-no-such-client');
    await expect(clients.table.emptyState).toContainText('لا توجد');
  });

  test('"has approved measurements" filter: yes + no add up to the total', async ({ clients }) => {
    await clients.gotoList();
    const total = await clients.table.totalCount();
    await clients.table.openFilters();
    await clients.table.filterSelect('لديه مقاسات معتمدة').selectOption('1');
    await clients.table.applyFilters();
    const withApproved = await clients.table.totalCount();
    // every client with approved measurements shows a date in "آخر قياس معتمد"
    for (const d of await clients.table.columnTexts('آخر قياس معتمد')) expect(d).toMatch(/\d{4}/);
    await clients.table.openFilters();
    await clients.table.filterSelect('لديه مقاسات معتمدة').selectOption('0');
    await clients.table.applyFilters();
    const without = await clients.table.totalCount();
    expect(withApproved + without).toBe(total);
  });

  test('date filter in the future returns no clients and reset restores the list', async ({ clients }) => {
    await clients.gotoList();
    const total = await clients.table.totalCount();
    await clients.table.openFilters();
    await clients.page.locator('[id="tableFiltersForm.created_at.created_from"]').fill('2099-01-01');
    await clients.table.applyFilters();
    await expect(clients.table.emptyState).toBeVisible();
    await clients.table.openFilters();
    await clients.table.resetFilters();
    expect(await clients.table.totalCount()).toBe(total);
  });

  test('view page shows client data and its sessions relation', async ({ clients, page }) => {
    await clients.gotoList();
    const name = (await clients.table.columnTexts('الاسم'))[0];
    const code = (await clients.table.columnTexts('كود العميل'))[0];
    const sessionsCount = Number((await clients.table.columnTexts('الجلسات'))[0]);
    await clients.openRowAction(name, 'عرض');
    await clients.expectHeading(name);
    await clients.expectBreadcrumbs('العملاء', name, 'عرض');
    await expect(clients.main.getByText(code, { exact: false }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'ملخص الجلسات' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'جلسات القياس' })).toBeVisible();

    const relation = new FilamentTable(page);
    await relation.expectColumns(['#', 'الحالة', 'الطريقة', 'الموظف', 'التاريخ']);
    expect(await relation.totalCount(), 'relation rows = "الجلسات" column of the list').toBe(sessionsCount);
  });

  test('a session in the client relation opens the session page', async ({ clients, page }) => {
    await clients.gotoList();
    const name = (await clients.table.columnTexts('الاسم'))[0];
    await clients.openRowAction(name, 'عرض');
    const relation = new FilamentTable(page);
    const id = (await relation.columnTexts('#'))[0];
    await relation.rowAction(relation.rows.first(), 'عرض').click();
    await expect(page).toHaveURL(new RegExp(`/admin/measurement-sessions/${id}$`));
    await expect(page.getByRole('heading', { level: 1, name: `جلسة ${id}` })).toBeVisible();
  });

  test('edit page loads with the current values (not saved)', async ({ clients }) => {
    await clients.gotoList();
    const name = (await clients.table.columnTexts('الاسم'))[0];
    const code = (await clients.table.columnTexts('كود العميل'))[0];
    const phone = (await clients.table.columnTexts('رقم الهاتف'))[0];
    await clients.openRowAction(name, 'تعديل');
    await clients.expectHeading(`تعديل ${name}`);
    await expect(clients.nameInput).toHaveValue(name);
    await expect(clients.codeInput).toHaveValue(code);
    await expect.poll(async () => (await clients.phoneInput.inputValue()).replace(/\D/g, '').slice(-8)).toBe(phone.replace(/\D/g, '').slice(-8));
    await expect(clients.saveSubmit()).toBeEnabled(); // present, never clicked
  });

  test.describe('create form', () => {
    test.use({ allowedLivewireCalls: ['create'] });

    test('submitting empty shows required errors and creates nothing', async ({ clients, page }) => {
      await clients.gotoList();
      const before = await clients.table.totalCount();
      await clients.clickCreate();
      await expect(page).toHaveURL(/\/admin\/clients\/create$/);
      await expect(clients.nameInput).toBeVisible();
      await expect(clients.codeInput).toBeVisible();
      await expect(clients.notesInput).toBeVisible();
      await clients.createSubmit().click();
      await expect(clients.fieldErrors()).toHaveText([MESSAGES.required('الاسم'), MESSAGES.required('رقم الهاتف')]);
      await expect(page).toHaveURL(/\/admin\/clients\/create$/);
      await clients.gotoList();
      expect(await clients.table.totalCount()).toBe(before);
    });
  });

  test('export menu offers Excel and CSV', async ({ clients, page }) => {
    await clients.gotoList();
    await page.getByRole('button', { name: 'تصدير', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Excel', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'CSV', exact: true })).toBeVisible();
  });

  test.describe('CRUD @write', () => {
    test.use({ allowedLivewireCalls: ['*'] });

    test('creates, edits and deletes an AT- client', async ({ requireWrite, clients, page }) => {
      void requireWrite;
      const name = `${WRITE_PREFIX}Client ${Date.now()}`;
      await clients.gotoCreate();
      await clients.nameInput.fill(name);
      await clients.phoneInput.fill(`5${String(Date.now()).slice(-8)}`);
      await clients.notesInput.fill('Created by automation – safe to delete');
      await clients.createSubmit().click();
      await expect(page).toHaveURL(/\/admin\/clients\/\d+(\/edit)?$/);

      await clients.gotoList();
      await clients.table.search(name);
      await expect(clients.table.rows).toHaveCount(1);

      await clients.openRowAction(name, 'تعديل');
      await clients.notesInput.fill('edited by automation');
      await clients.saveSubmit().click();
      await expect(page.getByText('تم الحفظ')).toBeVisible();

      // cleanup
      await clients.gotoList();
      await clients.table.search(name);
      await clients.table.rowAction(clients.table.rows.first(), 'حذف').click();
      await page.locator('.fi-modal-window').getByRole('button', { name: /حذف|تأكيد/ }).last().click();
      await clients.table.search(name);
      await expect(clients.table.emptyState).toBeVisible();
    });
  });
});
