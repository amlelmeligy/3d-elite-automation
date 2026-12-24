import { Locator, Page, Response, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * Shared shell of every Filament admin page: sidebar, topbar (global search, user menu),
 * breadcrumbs, header actions, notifications.
 */
export class DashboardBasePage extends BasePage {
  readonly sidebar: Locator;
  readonly globalSearch: Locator;
  readonly globalSearchResults: Locator;
  readonly userMenuButton: Locator;
  readonly breadcrumbs: Locator;
  readonly headerActions: Locator;
  readonly main: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.locator('aside.fi-sidebar');
    this.globalSearch = page.getByRole('searchbox', { name: 'بحث عام' });
    this.globalSearchResults = page.locator('.fi-global-search-results-ctn');
    this.userMenuButton = page.getByRole('button', { name: 'قائمة المستخدم' });
    this.breadcrumbs = page.locator('nav.fi-breadcrumbs');
    this.headerActions = page.locator('.fi-header-actions-ctn');
    this.main = page.locator('main');
  }

  /** Opens a path and returns the main document response. */
  async visit(path: string): Promise<Response | null> {
    return this.page.goto(path, { waitUntil: 'networkidle' });
  }

  /** Fails when the page is a Laravel/Filament error page or returned a 4xx/5xx status. */
  async expectNoServerError(response?: Response | null) {
    if (response) expect(response.status(), `HTTP status of ${response.url()}`).toBeLessThan(400);
    await expect(this.page.getByText(/Server Error|Internal Server Error|Page Expired|Whoops|Not Found|Forbidden/i)).toHaveCount(0);
    await expect(this.page).not.toHaveTitle(/^(4\d\d|5\d\d)\b|Error/i);
  }

  // ---- sidebar ----
  sidebarGroup(label: string): Locator {
    return this.sidebar.locator(`li.fi-sidebar-group[data-group-label="${label}"]`);
  }

  sidebarLink(label: string): Locator {
    return this.sidebar.locator('a.fi-sidebar-item-btn').filter({ has: this.page.locator('.fi-sidebar-item-label', { hasText: new RegExp(`^\\s*${label}\\s*$`) }) });
  }

  /** Expands a collapsed sidebar group (no-op when already expanded). */
  async expandGroup(label: string) {
    const toggle = this.sidebarGroup(label).getByRole('button', { name: label, exact: true });
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }

  async navigateViaSidebar(group: string | null, label: string) {
    if (group) await this.expandGroup(group);
    const link = this.sidebarLink(label);
    await expect(link).toBeVisible();
    await link.click();
    await this.page.waitForLoadState('networkidle');
  }

  // ---- breadcrumbs ----
  breadcrumbItems(): Locator {
    return this.breadcrumbs.locator('li.fi-breadcrumbs-item');
  }

  async expectBreadcrumbs(...items: string[]) {
    await expect(this.breadcrumbItems()).toHaveText(items.map((i) => new RegExp(i.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))));
  }

  // ---- global search ----
  async searchGlobally(query: string) {
    await this.globalSearch.fill(query); // wire:model.live.debounce.500ms → results appear after the round trip
    await expect(this.globalSearchResults).toBeVisible();
  }

  globalSearchResult(name: string): Locator {
    return this.globalSearchResults.getByRole('link', { name });
  }

  // ---- user menu ----
  async openUserMenu() {
    await this.userMenuButton.click();
    await expect(this.page.getByRole('button', { name: 'تسجيل الخروج' })).toBeVisible();
  }

  /** Logs out. ONLY call this from a context with its own fresh login (never the shared storageState). */
  async logout() {
    await this.openUserMenu();
    await this.page.getByRole('button', { name: 'تسجيل الخروج' }).click();
  }

  // ---- header / forms ----
  headerButton(name: string | RegExp): Locator {
    return this.headerActions.getByRole('button', { name });
  }

  /** Validation error messages under form fields. */
  fieldErrors(): Locator {
    return this.page.locator('.fi-fo-field-wrp-error-message');
  }

  /** Input located by its visible Filament label (labels end with "*" when required). */
  field(label: string): Locator {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.main.getByRole('textbox', { name: new RegExp(`^\\s*${escaped}\\s*\\*?\\s*$`) })
      .or(this.main.getByRole('spinbutton', { name: new RegExp(`^\\s*${escaped}\\s*\\*?\\s*$`) }))
      .first();
  }
}
