import { Page } from '@playwright/test';
import { test as base, expect } from './index';
import { AdminLoginPage } from '../pages/dashboard/AdminLoginPage';
import { DashboardBasePage } from '../pages/dashboard/DashboardBasePage';
import { ResourcePage, ResourceConfig } from '../pages/dashboard/ResourcePage';
import { EmployeesPage } from '../pages/dashboard/EmployeesPage';
import { ClientsPage } from '../pages/dashboard/ClientsPage';
import { MeasurementSessionsPage } from '../pages/dashboard/MeasurementSessionsPage';
import { ReportsPage } from '../pages/dashboard/ReportsPage';
import { SettingsPage } from '../pages/dashboard/SettingsPage';
import { installLivewireGuard, LivewireGuard } from '../utils/dashboard-livewire-guard';

type DashboardOptions = {
  /**
   * Livewire calls let through the write guard (see utils/dashboard-livewire-guard.ts).
   * Default [] = every persisting call is aborted. ['create'] for create-validation tests, ['*'] for @write tests.
   */
  allowedLivewireCalls: string[];
};

type DashboardFixtures = {
  /** Auto fixture: blocks persisting Livewire calls on the live dashboard. */
  livewireGuard: LivewireGuard;
  adminLogin: AdminLoginPage;
  shell: DashboardBasePage;
  employees: EmployeesPage;
  clients: ClientsPage;
  sessions: MeasurementSessionsPage;
  reports: ReportsPage;
  /** Factory for any other Filament resource (CMS, users, roles, dictionary...). */
  resource: (config: ResourceConfig) => ResourcePage;
  /** Factory for single-form settings pages. */
  settings: (path: string, title: string) => SettingsPage;
  /** Uncaught JS errors on the page (asserted empty by navigation tests). */
  pageErrors: string[];
};

export const test = base.extend<DashboardOptions & DashboardFixtures>({
  allowedLivewireCalls: [[], { option: true }],
  livewireGuard: [
    async ({ page, allowedLivewireCalls }, use) => {
      await use(await installLivewireGuard(page, allowedLivewireCalls));
    },
    { auto: true },
  ],
  adminLogin: async ({ page }, use) => use(new AdminLoginPage(page)),
  shell: async ({ page }, use) => use(new DashboardBasePage(page)),
  employees: async ({ page }, use) => use(new EmployeesPage(page)),
  clients: async ({ page }, use) => use(new ClientsPage(page)),
  sessions: async ({ page }, use) => use(new MeasurementSessionsPage(page)),
  reports: async ({ page }, use) => use(new ReportsPage(page)),
  resource: async ({ page }, use) => use((config) => new ResourcePage(page, config)),
  settings: async ({ page }, use) => use((path, title) => new SettingsPage(page, path, title)),
  pageErrors: async ({ page }, use) => {
    const errors: string[] = [];
    const onError = (e: Error) => errors.push(e.message);
    page.on('pageerror', onError);
    await use(errors);
    page.off('pageerror', onError);
  },
});

export { expect };
export type { Page };
