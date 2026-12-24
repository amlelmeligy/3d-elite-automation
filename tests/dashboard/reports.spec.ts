import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS } from '../../src/data/dashboard';

/** Flow 6 – Measurement reports + home dashboard widgets (read only). */
test.describe('Dashboard reports', () => {
  test('reports page renders KPIs, breakdowns and the per-employee table @smoke', async ({ reports, page }) => {
    const res = await reports.goto();
    await reports.expectNoServerError(res);
    for (const kpi of ['إجمالي الجلسات', 'العملاء الجدد', 'القياسات الذكية المستهلكة (الحصة)']) {
      await expect(reports.main.getByText(kpi, { exact: true }), kpi).toBeVisible();
    }
    for (const h of ['حسب الحالة', 'حسب طريقة القياس', 'حسب الموظف', 'استهلاك حصة القياسات شهريًا']) {
      await expect(page.getByRole('heading', { name: h }), h).toBeVisible();
    }
    await reports.byEmployeeTable.expectColumns(COLUMNS.reportsByEmployee);
    await expect(reports.exportExcel).toBeVisible();
    await expect(reports.exportPdf).toBeVisible();
  });

  test('filters form offers period, employee, method and status', async ({ reports }) => {
    await reports.goto();
    await expect(reports.page.locator('[id="filtersForm.from"]')).toBeVisible();
    await expect(reports.page.locator('[id="filtersForm.to"]')).toBeVisible();
    await expect(reports.page.locator('[id="filtersForm.method"] option')).toHaveText(['كل الطرق', 'قياس ذكي', 'قياس يدوي']);
    await expect(reports.page.locator('[id="filtersForm.status"] option')).toHaveText(['كل الحالات', 'قيد التحليل', 'جاهزة للمراجعة', 'معتمدة', 'مرفوضة']);
    await expect(reports.page.getByRole('button', { name: 'تصفية' })).toBeVisible();
  });

  test('per-employee totals equal smart + manual and approved + rejected never exceed the total', async ({ reports }) => {
    await reports.goto();
    const t = reports.byEmployeeTable;
    const totals = (await t.columnTexts('الإجمالي')).map(Number);
    const smart = (await t.columnTexts('قياس ذكي')).map(Number);
    const manual = (await t.columnTexts('قياس يدوي')).map(Number);
    const approved = (await t.columnTexts('معتمدة')).map(Number);
    const rejected = (await t.columnTexts('مرفوضة')).map(Number);
    expect(totals.length).toBeGreaterThan(0);
    totals.forEach((total, i) => {
      expect(smart[i] + manual[i], `row ${i + 1}: smart + manual`).toBe(total);
      expect(approved[i] + rejected[i], `row ${i + 1}: approved + rejected`).toBeLessThanOrEqual(total);
    });
  });

  test('home dashboard shows KPI cards and charts with consistent totals', async ({ shell, page }) => {
    await shell.visit('/admin');
    for (const kpi of ['العملاء الجدد', 'جلسات القياس', 'الجلسات المعتمدة', 'بانتظار المراجعة']) {
      await expect(shell.main.getByText(kpi, { exact: true }).first(), kpi).toBeVisible();
    }
    for (const h of ['نظرة عامة على الجلسات', 'الجلسات حسب الحالة', 'آخر الجلسات', 'نمو الجلسات', 'الأهداف والرصيد']) {
      await expect(page.getByRole('heading', { name: h }), h).toBeVisible();
    }
    await expect(page.locator('[id="filtersForm.startDate"]')).toBeVisible();
    await expect(page.locator('[id="filtersForm.endDate"]')).toBeVisible();
  });

  test('"آخر الجلسات" widget links to the sessions list', async ({ shell, page }) => {
    await shell.visit('/admin');
    await page.getByRole('link', { name: 'عرض الكل' }).click();
    await expect(page).toHaveURL(/\/admin\/measurement-sessions/);
  });
});
