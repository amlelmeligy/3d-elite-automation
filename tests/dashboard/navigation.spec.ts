import { test, expect } from '../../src/fixtures/dashboard';
import { PROFILE_PAGE, SIDEBAR_GROUPS, SIDEBAR_PAGES } from '../../src/data/dashboard';

/** Flow 2 – Navigation: sidebar, page headings, breadcrumbs, global search, user menu. */
test.describe('Dashboard navigation', () => {
  test('sidebar shows every navigation group @smoke', async ({ shell }) => {
    await shell.visit('/admin');
    for (const group of SIDEBAR_GROUPS) {
      await expect(shell.sidebarGroup(group), `group "${group}"`).toBeVisible();
    }
  });

  for (const p of SIDEBAR_PAGES) {
    test(`opens "${p.label}" from the sidebar with its heading and no error @smoke`, async ({ shell, page, pageErrors }) => {
      // start from a page other than the target so the click really navigates
      await shell.visit(p.path === '/admin' ? '/admin/profile' : '/admin');
      await shell.navigateViaSidebar(p.group, p.label);
      await expect(page).toHaveURL(new RegExp(`${p.path.replace(/\//g, '\\/')}(\\?.*)?$`));
      await shell.expectHeading(p.heading);
      await shell.expectNoServerError();
      await expect(shell.sidebarLink(p.label).locator('xpath=..')).toHaveClass(/fi-active/);
      expect(pageErrors, 'uncaught JS errors').toEqual([]);
    });
  }

  test('profile page opens from the user menu', async ({ shell, page }) => {
    await shell.visit('/admin');
    await shell.openUserMenu();
    await page.getByRole('link', { name: 'الملف الشخصي' }).click();
    await expect(page).toHaveURL(new RegExp(`${PROFILE_PAGE.path}$`));
    await shell.expectHeading(PROFILE_PAGE.heading);
  });

  test('every page answers HTTP 200 on direct load', async ({ shell }) => {
    for (const p of [...SIDEBAR_PAGES, PROFILE_PAGE]) {
      const res = await shell.visit(p.path);
      expect(res?.status(), p.path).toBe(200);
    }
  });

  test('list pages show "<resource> / القائمة" breadcrumbs', async ({ shell }) => {
    for (const p of SIDEBAR_PAGES.filter((x) => x.breadcrumb)) {
      await shell.visit(p.path);
      await shell.expectBreadcrumbs(p.breadcrumb!, 'القائمة');
    }
  });

  test('breadcrumb link returns from a record page to its list', async ({ shell, page }) => {
    await shell.visit('/admin/clients/create');
    await shell.expectBreadcrumbs('العملاء', 'إضافة');
    await shell.breadcrumbs.getByRole('link', { name: 'العملاء' }).click();
    await expect(page).toHaveURL(/\/admin\/clients$/);
    await shell.expectHeading('العملاء');
  });

  test('global search finds a client and opens its record', async ({ shell, clients, page }) => {
    // take a real client name from the list instead of hard-coding data
    await clients.gotoList();
    const name = (await clients.table.columnTexts('الاسم'))[0];
    await shell.searchGlobally(name);
    await expect(shell.globalSearchResults.getByText('العملاء')).toBeVisible();
    await shell.globalSearchResult(name).first().click();
    await expect(page).toHaveURL(/\/admin\/clients\/\d+/);
    await shell.expectHeading(name);
  });

  test('global search shows an empty message for unknown text', async ({ shell }) => {
    await shell.visit('/admin');
    await shell.searchGlobally('zzq-no-such-record-xx');
    await expect(shell.globalSearchResults).toContainText('لم يتم العثور على نتائج');
  });

  test('sidebar groups expand to reveal their links', async ({ shell }) => {
    await shell.visit('/admin');
    await expect(shell.sidebarLink('الموظفون')).toBeHidden();
    await shell.expandGroup('إدارة المستخدمين');
    await expect(shell.sidebarLink('الموظفون')).toBeVisible();
    await expect(shell.sidebarLink('العملاء')).toBeVisible();
  });
});
