import { Locator, Page, expect } from '@playwright/test';

/** Wrapper around a Filament 4 table (list pages and relation managers). */
export class FilamentTable {
  readonly root: Locator;
  readonly rows: Locator;
  readonly headers: Locator;
  readonly searchInput: Locator;
  readonly emptyState: Locator;
  readonly filtersButton: Locator;
  readonly paginationSummary: Locator;
  readonly tabs: Locator;

  /**
   * @param root  table container (default: first Filament table on the page)
   * @param rowSelector  rows inside root; plain HTML tables (custom pages) use 'tbody tr'
   */
  constructor(readonly page: Page, root?: Locator, rowSelector = 'tbody tr.fi-ta-row') {
    this.root = root ?? page.locator('.fi-ta').first();
    this.rows = this.root.locator(rowSelector);
    this.headers = this.root.locator('thead th');
    this.searchInput = this.root.locator('.fi-ta-search-field input');
    this.emptyState = this.root.locator('.fi-ta-empty-state');
    this.filtersButton = this.root.getByRole('button', { name: 'تصفية' });
    this.paginationSummary = this.root.locator('.fi-pagination-overview');
    this.tabs = page.getByRole('tablist').first();
  }

  async expectColumns(columns: string[]) {
    for (const c of columns) {
      await expect(this.headers.filter({ hasText: new RegExp(`^\\s*${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) }).first(), `column "${c}"`).toBeVisible();
    }
  }

  /** Waits for Livewire to finish re-rendering the table (loading indicator gone). */
  async settle() {
    await this.page.waitForLoadState('networkidle');
    await expect(this.root.locator('.fi-loading-indicator').filter({ visible: true })).toHaveCount(0);
  }

  /** Types into the table search box and waits for the debounced (500ms) Livewire refresh. */
  async search(query: string) {
    const refresh = this.page.waitForResponse((r) => r.url().includes('/livewire/update') && r.request().method() === 'POST');
    await this.searchInput.fill(query);
    await refresh;
    await this.settle();
  }

  row(text: string | RegExp): Locator {
    return this.rows.filter({ hasText: text });
  }

  /** Cell texts of one column (by header text) for all visible rows. */
  async columnTexts(header: string): Promise<string[]> {
    const headerTexts = (await this.headers.allInnerTexts()).map((t) => t.trim());
    const idx = headerTexts.findIndex((t) => t === header);
    if (idx < 0) throw new Error(`Column "${header}" not found in [${headerTexts.join(', ')}]`);
    return (await this.rows.locator(`td:nth-child(${idx + 1})`).allInnerTexts()).map((t) => t.trim());
  }

  /**
   * Total records from the pagination summary "عرض 1 إلى 10 من 42 نتائج".
   * Returns the visible row count when there is no summary (single short page) and 0 for the empty state.
   */
  async totalCount(): Promise<number> {
    if (await this.emptyState.isVisible()) return 0;
    if (await this.paginationSummary.isVisible()) {
      const text = (await this.paginationSummary.innerText()).replace(/\s+/g, ' ');
      const nums = text.match(/[\d٠-٩]+/g) ?? [];
      const last = nums[nums.length - 1];
      if (last) return Number(last.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
    }
    return this.rows.count();
  }

  // ---- tabs (list page tabs, e.g. measurement session statuses) ----
  tab(name: string): Locator {
    return this.tabs.getByRole('tab', { name: new RegExp(`^\\s*${name}\\s*[\\d٠-٩]*\\s*$`) });
  }

  async tabCount(name: string): Promise<number> {
    const badge = (await this.tab(name).locator('.fi-badge').innerText()).trim();
    return Number(badge);
  }

  async openTab(name: string) {
    const refresh = this.page.waitForResponse((r) => r.url().includes('/livewire/update'));
    await this.tab(name).click();
    await refresh;
    await expect(this.tab(name)).toHaveAttribute('aria-selected', /.+/);
    await this.settle();
  }

  // ---- filters (deferred filters panel) ----
  /** Opens the filters dropdown (it may stay open after "تطبيق التصفيات", so only toggle when closed). */
  async openFilters() {
    const heading = this.page.getByRole('heading', { name: 'التصفيات' });
    if (!(await heading.isVisible())) await this.filtersButton.click();
    await expect(heading).toBeVisible();
  }

  filterSelect(label: string): Locator {
    return this.page.locator('.fi-ta-filters').getByLabel(label, { exact: true });
  }

  async applyFilters() {
    const refresh = this.page.waitForResponse((r) => r.url().includes('/livewire/update'));
    await this.page.getByRole('button', { name: 'تطبيق التصفيات' }).click();
    await refresh;
    await this.settle();
    await this.closeFilters();
  }

  /** The filters dropdown stays open after applying and covers the rows: close it. */
  async closeFilters() {
    const heading = this.page.getByRole('heading', { name: 'التصفيات' });
    if (await heading.isVisible()) await this.filtersButton.click();
    await expect(heading).toBeHidden();
  }

  async resetFilters() {
    const refresh = this.page.waitForResponse((r) => r.url().includes('/livewire/update'));
    await this.page.getByRole('button', { name: 'إعادة ضبط التصفيات' }).click();
    await refresh;
    await this.settle();
    await this.closeFilters();
  }

  /** Row action link/button (e.g. "عرض", "تعديل") of a given row. */
  rowAction(row: Locator, name: string): Locator {
    return row.getByRole('link', { name, exact: true }).or(row.getByRole('button', { name, exact: true })).first();
  }
}
