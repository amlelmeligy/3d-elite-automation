import { test, expect } from '../../src/fixtures/website';
import { SESSION_STATUSES, SessionStatus } from '../../src/data/website';

const STATUSES = Object.keys(SESSION_STATUSES) as SessionStatus[];

test.describe('Sessions', () => {
  test('session list loads with status tabs and cards @smoke', async ({ sessionsPage: s }) => {
    await s.goto();
    await expect(s.tab('all')).toBeVisible();
    for (const st of STATUSES) await expect(s.tab(st)).toHaveAttribute('href', `/dashboard/sessions?status=${st}`);
    test.skip((await s.tabCount('all')) === 0, 'No sessions');
    await expect(s.cards.first()).toBeVisible();
    await expect(s.rangeLabel).toBeVisible();
  });

  test('tab counters match /employee/sessions status_counts @regression', async ({ sessionsPage: s, employeeApi }) => {
    const { data } = await employeeApi.json('/employee/sessions?per_page=1');
    await s.goto();
    expect(await s.tabCount('all')).toBe(data.status_counts.all);
    for (const st of STATUSES) expect(await s.tabCount(st), st).toBe(data.status_counts[st]);
  });

  test('filters by status tab: every card carries that status @regression', async ({ sessionsPage: s, page }) => {
    await s.goto();
    const counts = await Promise.all(STATUSES.map((st) => s.tabCount(st)));
    const st = STATUSES[counts.findIndex((c) => c > 0)];
    test.skip(!st, 'No sessions in any status');
    await s.tab(st).click();
    await expect(page).toHaveURL(new RegExp(`status=${st}`));
    await expect(s.tab(st)).toHaveAttribute('aria-current', /page|true/);
    await expect(s.cards.first()).toBeVisible();
    for (const card of await s.cards.all()) await expect(card).toContainText(SESSION_STATUSES[st]);
  });

  test('shows an empty state for a status with no sessions @regression', async ({ sessionsPage: s, page }) => {
    await s.goto();
    const counts = await Promise.all(STATUSES.map((st) => s.tabCount(st)));
    const st = STATUSES[counts.findIndex((c) => c === 0)];
    test.skip(!st, 'Every status has sessions');
    await s.goto(st);
    await expect(s.cards).toHaveCount(0);
    await expect(page.getByText(new RegExp(`^لا توجد جلسات`))).toBeVisible();
    await expect(page.getByRole('link', { name: 'عرض كل الجلسات' })).toBeVisible();
  });

  test('paginates to page 2 @regression', async ({ sessionsPage: s, page }) => {
    await s.goto();
    test.skip(!(await s.pagination.getByRole('button', { name: 'الصفحة 2' }).isVisible()), 'Only one page of sessions');
    await s.pagination.getByRole('button', { name: 'الصفحة 2' }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(s.rangeLabel).toHaveText(/^عرض 13–/);
  });

  test('switches to table view with the expected columns @regression', async ({ sessionsPage: s, page }) => {
    await s.goto();
    test.skip((await s.cards.count()) === 0, 'No sessions');
    await page.getByRole('button', { name: 'عرض الجدول' }).click();
    await expect(s.table).toBeVisible();
    await expect(s.table.getByRole('columnheader')).toHaveText(['العميل', 'الحالة', 'التاريخ والوقت', 'الطريقة · الموظف', 'الإجراء']);
  });

  test('approved session details are read-only and match the API values @smoke', async ({ sessionDetailsPage: d, employeeApi, page }) => {
    const session = await employeeApi.firstSession('approved');
    test.skip(!session, 'No approved session');
    const { data } = await employeeApi.json(`/employee/sessions/${session!.id}`);
    await d.goto(session!.id);
    await expect(d.heading(`جلسة ${data.client.name}`)).toBeVisible();
    await expect(d.badge('معتمدة')).toBeVisible();
    await expect(d.lockedNote).toBeVisible();
    await expect(d.approvedPanel).toBeVisible();
    await expect(d.values.getByRole('textbox')).toHaveCount(0);
    await expect(d.approveButton).toHaveCount(0);
    await expect(d.valueItems).toHaveCount(data.values.length);
    for (const v of data.values) {
      await expect(d.valueItem(v.name)).toContainText(`قيمة الخياط: ${v.tailor_value} سم`);
    }
    await expect(page.getByRole('link', { name: 'فتح ملف العميل' })).toHaveAttribute('href', `/dashboard/customers/${data.client.id}`);
    await expect(page.getByRole('link', { name: 'قياس جديد لهذا العميل' })).toHaveAttribute('href', `/dashboard/measurements/new?customer=${data.client.id}`);
  });

  test('opens a session from the list @regression', async ({ sessionsPage: s, page }) => {
    await s.goto();
    test.skip((await s.cards.count()) === 0, 'No sessions');
    const name = await s.cards.first().getByRole('heading', { level: 3 }).innerText();
    await s.cards.first().click();
    await expect(page).toHaveURL(/\/dashboard\/sessions\/\d+$/);
    await expect(page.getByRole('heading', { level: 1, name: `جلسة ${name}` })).toBeVisible();
  });

  test('shows a 404 page for a non-existent session @regression', async ({ page }) => {
    const res = await page.goto('/dashboard/sessions/99999999', { waitUntil: 'networkidle' });
    expect(res?.status()).toBe(404);
    await expect(page.getByText('الصفحة غير موجودة')).toBeVisible();
  });
});
