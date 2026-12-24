import { test, expect } from '../../src/fixtures/dashboard';
import { COLUMNS } from '../../src/data/dashboard';

/** Flow 10 – Roles & permissions (Filament Shield) and admin users. READ ONLY. */
test.describe('Dashboard roles and users', () => {
  test('roles list renders with name, users count, permissions and updated date @smoke', async ({ resource }) => {
    const roles = resource({ path: '/admin/shield/roles', heading: 'الأدوار' });
    const res = await roles.gotoList();
    await roles.expectNoServerError(res);
    await roles.table.expectColumns(COLUMNS.roles);
    await expect(roles.table.rows.first()).toBeVisible();
    for (const c of await roles.table.columnTexts('عدد المستخدمين')) expect(c).toMatch(/^\d+$/);
    for (const c of await roles.table.columnTexts('الصلاحيات')) expect(c).toMatch(/^\d+$/);
  });

  test('role edit page shows the permission groups per resource (not saved)', async ({ resource, page }) => {
    const roles = resource({ path: '/admin/shield/roles', heading: 'الأدوار' });
    await roles.gotoList();
    const name = (await roles.table.columnTexts('الاسم'))[0];
    await roles.openRowAction(name, 'تعديل');
    await roles.expectHeading(`تعديل ${name}`);
    for (const group of ['العميل', 'الموظفون', 'جلسة قياس', 'المقاس', 'الأدوار']) {
      await expect(page.getByRole('heading', { name: group, exact: true }).first(), group).toBeVisible();
    }
    await expect(page.getByRole('tab', { name: /المصادر/ }).or(page.getByRole('button', { name: /المصادر/ })).first()).toBeVisible();
  });

  test('roles "users count" link opens the users list filtered by that role', async ({ resource, page }) => {
    const roles = resource({ path: '/admin/shield/roles', heading: 'الأدوار' });
    await roles.gotoList();
    const row = roles.table.rows.first();
    const count = Number((await roles.table.columnTexts('عدد المستخدمين'))[0]);
    await row.getByRole('link', { name: String(count), exact: true }).first().click();
    await expect(page).toHaveURL(/\/admin\/users\?role_id=\d+/);
    await expect(page.getByRole('heading', { level: 1, name: 'المستخدمين' })).toBeVisible();
  });

  test('users list shows name, email and roles', async ({ resource }) => {
    const users = resource({ path: '/admin/users', heading: 'المستخدمين' });
    await users.gotoList();
    await users.table.expectColumns(COLUMNS.users);
    for (const e of await users.table.columnTexts('البريد الإلكتروني')) expect(e).toMatch(/@/);
  });
});
