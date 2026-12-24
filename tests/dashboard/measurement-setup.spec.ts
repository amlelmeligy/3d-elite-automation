import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS, DICTIONARY_MEASUREMENTS, ENGINE_SETTINGS_FIELDS } from '../../src/data/dashboard';

/**
 * Flow 7 – Measurement setup: dictionary, engine mapping (ease), pattern mapping, engine settings.
 * STRICTLY READ ONLY – these values drive real measurements. Inline inputs are never typed into,
 * save buttons are never clicked (and the Livewire guard aborts any save anyway).
 */
test.describe('Dashboard measurement setup', () => {
  test('dictionary lists the 6 thobe measurements with their columns @smoke', async ({ resource }) => {
    const dict = resource({ path: '/admin/measurements', heading: 'قاموس المقاسات الموحد' });
    await dict.gotoList();
    await dict.table.expectColumns(COLUMNS.dictionary);
    const names = await dict.table.columnTexts('المقاس');
    for (const m of DICTIONARY_MEASUREMENTS) expect(names, m).toContain(m);
    await expect(dict.page.getByRole('link', { name: '+ إضافة مقاس' })).toBeVisible();
  });

  test('dictionary min value is lower than max value for every measurement', async ({ resource }) => {
    const dict = resource({ path: '/admin/measurements', heading: 'قاموس المقاسات الموحد' });
    await dict.gotoList();
    const mins = (await dict.table.columnTexts('الحد الأدنى')).map(Number);
    const maxs = (await dict.table.columnTexts('الحد الأعلى')).map(Number);
    mins.forEach((min, i) => expect(min, `row ${i + 1}`).toBeLessThan(maxs[i]));
    for (const u of await dict.table.columnTexts('الوحدة')) expect(u).toBe('سم');
  });

  test('dictionary edit page loads the measurement in a 2-step wizard (not saved)', async ({ resource, page }) => {
    const dict = resource({ path: '/admin/measurements', heading: 'قاموس المقاسات الموحد' });
    await dict.gotoList();
    await dict.openRowAction(DICTIONARY_MEASUREMENTS[0], 'تعديل');
    await dict.expectHeading('تعديل المقاس');
    await expect(page.locator('[id="form.name.ar"]')).toHaveValue(DICTIONARY_MEASUREMENTS[0]);
    await expect(page.locator('[id="form.name.en"]')).not.toHaveValue('');
    await expect(page.locator('[id="form.code"]')).not.toHaveValue('');
    await expect(page.getByRole('button', { name: 'مقاس القاموس' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'الوسع' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'الخطوة التالية' })).toBeVisible();
  });

  test('engine mapping shows a numeric ease input per measurement', async ({ resource }) => {
    const mapping = resource({ path: '/admin/measurements/engine-mapping', heading: 'الوسع لكل مقاس' });
    await mapping.gotoList();
    await mapping.table.expectColumns(COLUMNS.engineMapping);
    const names = await mapping.table.columnTexts('مقاس القاموس');
    for (const m of DICTIONARY_MEASUREMENTS) expect(names).toContain(m);
    const inputs = mapping.table.rows.locator('input[type=number]');
    await expect(inputs).toHaveCount(names.length);
    for (const v of await inputs.evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value))) {
      expect(v).toMatch(/^-?\d+(\.\d+)?$/);
    }
  });

  test('pattern mapping shows the pattern-program name for each measurement', async ({ resource }) => {
    const mapping = resource({ path: '/admin/measurements/pattern-mapping', heading: 'ربط برنامج الباترون' });
    await mapping.gotoList();
    await mapping.table.expectColumns(COLUMNS.patternMapping);
    const names = await mapping.table.columnTexts('مقاس القاموس');
    for (const m of DICTIONARY_MEASUREMENTS) expect(names).toContain(m);
    const inputs = mapping.table.rows.locator('input[type=text]');
    await expect(inputs).toHaveCount(names.length);
  });

  test('engine settings page shows quota and input-limit fields with valid values', async ({ settings, page }) => {
    const s = settings('/admin/manage-measurement-engine-settings', 'إعدادات القياس');
    const res = await s.goto();
    await s.expectNoServerError(res);
    for (const h of ['هذا الشهر', 'تنبيه الحصة', 'حدود الإدخال']) await expect(s.sectionHeading(h), h).toBeVisible();
    await s.expectFields(ENGINE_SETTINGS_FIELDS);
    const num = async (id: string) => Number(await page.locator(`[id="form.${id}"]`).inputValue());
    expect(await num('height_min')).toBeLessThan(await num('height_max'));
    expect(await num('weight_min')).toBeLessThan(await num('weight_max'));
    expect(await num('quota_alert_remaining')).toBeGreaterThanOrEqual(0);
    await expect(s.saveButton()).toBeVisible(); // never clicked
  });
});
