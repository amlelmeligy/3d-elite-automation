import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS, DICTIONARY_MEASUREMENTS, SESSION_TABS } from '../../src/data/dashboard';

/**
 * Flow 5 – Measurement sessions (admin). READ ONLY: never approve/reject,
 * never click "تنزيل ملف المقاسات" (it marks the file as downloaded).
 */
test.describe('Dashboard measurement sessions', () => {
  test('list shows status tabs, columns and rows @smoke', async ({ sessions }) => {
    await sessions.gotoList();
    for (const t of SESSION_TABS) await expect(sessions.table.tab(t), `tab "${t}"`).toBeVisible();
    await sessions.table.expectColumns(COLUMNS.sessions);
    await expect(sessions.table.rows.first()).toBeVisible();
  });

  test('tab counts are numbers and "الكل" equals the sum of the other tabs', async ({ sessions }) => {
    await sessions.gotoList();
    const counts: Record<string, number> = {};
    for (const t of SESSION_TABS) {
      counts[t] = await sessions.table.tabCount(t);
      expect(Number.isInteger(counts[t]), `count of "${t}"`).toBe(true);
      expect(counts[t]).toBeGreaterThanOrEqual(0);
    }
    const others = SESSION_TABS.filter((t) => t !== 'الكل').reduce((s, t) => s + counts[t], 0);
    expect(counts['الكل']).toBe(others);
  });

  test('"الكل" tab count equals the table total', async ({ sessions }) => {
    await sessions.gotoList();
    expect(await sessions.table.totalCount()).toBe(await sessions.table.tabCount('الكل'));
  });

  for (const tab of ['معتمدة', 'مرفوضة'] as const) {
    test(`"${tab}" tab shows only ${tab} sessions and matches its badge`, async ({ sessions }) => {
      await sessions.gotoList();
      const badge = await sessions.table.tabCount(tab);
      test.skip(badge === 0, `no ${tab} sessions on this environment`);
      await sessions.table.openTab(tab);
      for (const s of await sessions.table.columnTexts('الحالة')) expect(s).toBe(tab);
      expect(await sessions.table.totalCount()).toBe(badge);
    });
  }

  test('rejected sessions show a rejection reason', async ({ sessions }) => {
    await sessions.gotoList();
    test.skip((await sessions.table.tabCount('مرفوضة')) === 0, 'no rejected sessions');
    await sessions.table.openTab('مرفوضة');
    for (const r of await sessions.table.columnTexts('سبب الرفض')) expect(r).not.toMatch(/^(—|)$/);
  });

  test('empty tabs show the empty state', async ({ sessions }) => {
    await sessions.gotoList();
    let checked = 0;
    for (const t of SESSION_TABS) {
      if ((await sessions.table.tabCount(t)) !== 0) continue;
      await sessions.table.openTab(t);
      await expect(sessions.table.emptyState).toBeVisible();
      checked++;
    }
    test.skip(checked === 0, 'no empty tab on this environment');
  });

  test('method filter: smart + manual add up to all sessions', async ({ sessions }) => {
    await sessions.gotoList();
    const total = await sessions.table.totalCount();
    await sessions.table.openFilters();
    await sessions.table.filterSelect('الطريقة').selectOption('smart');
    await sessions.table.applyFilters();
    const smart = await sessions.table.totalCount();
    for (const m of await sessions.table.columnTexts('الطريقة')) expect(m).toBe('قياس ذكي');
    await sessions.table.openFilters();
    await sessions.table.filterSelect('الطريقة').selectOption('manual');
    await sessions.table.applyFilters();
    const manual = await sessions.table.totalCount();
    for (const m of await sessions.table.columnTexts('الطريقة')) expect(m).toBe('قياس يدوي');
    expect(smart + manual).toBe(total);
  });

  test('search by client code narrows the list', async ({ sessions }) => {
    await sessions.gotoList();
    const code = (await sessions.table.columnTexts('كود العميل'))[0];
    await sessions.table.search(code);
    for (const c of await sessions.table.columnTexts('كود العميل')) expect(c).toContain(code);
  });

  test('session view shows client, status, employee and measurement values', async ({ sessions, page }) => {
    await sessions.gotoList();
    await sessions.table.openTab('معتمدة');
    const id = (await sessions.table.columnTexts('#'))[0];
    const client = (await sessions.table.columnTexts('العميل'))[0];
    const employee = (await sessions.table.columnTexts('الموظف'))[0];
    await sessions.table.rowAction(sessions.table.rows.first(), 'عرض').click();
    await expect(page).toHaveURL(new RegExp(`/admin/measurement-sessions/${id}$`));
    await sessions.expectHeading(`جلسة ${id}`);
    await sessions.expectBreadcrumbs('جلسات القياس', 'عرض');
    await expect(page.getByRole('heading', { name: client })).toBeVisible();
    await sessions.expectStatusBadge('معتمدة');
    await expect(sessions.main.getByText(employee).first()).toBeVisible();
    for (const h of ['مقاسات الثوب', 'تفاصيل الجلسة', 'حالة المراجعة', 'سجل الإجراءات']) {
      await expect(page.getByRole('heading', { name: h, exact: true }), h).toBeVisible();
    }
    const values = sessions.valuesTable();
    await expect(values.getByRole('columnheader')).toHaveText(['المقاس', 'قيمة الخياط', 'المدى', 'ملاحظة']);
    for (const m of DICTIONARY_MEASUREMENTS) await expect(values.getByRole('row', { name: new RegExp(m) }).first(), m).toBeVisible();
    // every tailor value is a number
    const cells = await values.locator('tbody tr td:nth-child(2)').allInnerTexts();
    for (const v of cells) expect(v.trim()).toMatch(/^\d+(\.\d+)?$/);
  });

  test('approved session offers the measurements file download and no approve/reject', async ({ sessions }) => {
    await sessions.gotoList();
    await sessions.table.openTab('معتمدة');
    const id = (await sessions.table.columnTexts('#'))[0];
    await sessions.gotoSession(id);
    await expect(sessions.downloadFileButton()).toBeVisible();
    await expect(sessions.downloadFileButton()).toBeEnabled();
    await expect(sessions.pdfSheetButton()).toBeVisible();
    await expect(sessions.approveOrRejectButtons()).toHaveCount(0); // already decided
  });

  test('approved rows offer "تنزيل ملف المقاسات" in the list', async ({ sessions }) => {
    await sessions.gotoList();
    await sessions.table.openTab('معتمدة');
    await expect(sessions.table.rowAction(sessions.table.rows.first(), 'تنزيل ملف المقاسات')).toBeVisible();
  });

  test('export "جلسات القياس — CSV" downloads a CSV file (read-only)', async ({ sessions, page }) => {
    await sessions.gotoList();
    await sessions.exportButton.click();
    for (const o of ['جلسات القياس — Excel', 'جلسات القياس — CSV', 'كل المقاسات — Excel', 'كل المقاسات — CSV']) {
      await expect(sessions.exportOption(o)).toBeVisible();
    }
    const download = page.waitForEvent('download');
    await sessions.exportOption('جلسات القياس — CSV').click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^sessions-\d{4}-\d{2}-\d{2}\.csv$/);
    const path = await file.path();
    const fs = await import('fs');
    const content = fs.readFileSync(path, 'utf-8');
    expect(content.split(/\r?\n/).filter(Boolean).length).toBeGreaterThan(1); // header + rows
  });
});
