import { test as base, expect } from './index';
import {
  LoginPage, HomePage, CustomersPage, CustomerDetailsPage, NewMeasurementPage, CapturePage,
  SessionsPage, SessionDetailsPage, AccountPage, NotificationsPanel,
} from '../pages/website';
import { EmployeeApi } from '../utils/website-api';
import { installWriteGuard } from '../utils/website-mocks';

type WebsiteFixtures = {
  /** Option: install the write guard (abort every non-GET API / 3rd-party request except login/logout). Default true. */
  writeGuard: boolean;
  /** Requests blocked by the guard ("METHOD url"). Assert it is empty to prove nothing tried to write. */
  blockedWrites: string[];
  employeeApi: EmployeeApi;
  loginPage: LoginPage;
  homePage: HomePage;
  customersPage: CustomersPage;
  customerDetailsPage: CustomerDetailsPage;
  newMeasurementPage: NewMeasurementPage;
  capturePage: CapturePage;
  sessionsPage: SessionsPage;
  sessionDetailsPage: SessionDetailsPage;
  accountPage: AccountPage;
  notificationsPanel: NotificationsPanel;
};

export const test = base.extend<WebsiteFixtures>({
  writeGuard: [true, { option: true }],
  blockedWrites: [
    async ({ page, writeGuard }, use) => {
      await use(writeGuard ? await installWriteGuard(page) : []);
    },
    { auto: true }, // always on, so a forgotten mock can never write to the live server
  ],
  employeeApi: async ({ request }, use) => use(new EmployeeApi(request)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  customersPage: async ({ page }, use) => use(new CustomersPage(page)),
  customerDetailsPage: async ({ page }, use) => use(new CustomerDetailsPage(page)),
  newMeasurementPage: async ({ page }, use) => use(new NewMeasurementPage(page)),
  capturePage: async ({ page }, use) => use(new CapturePage(page)),
  sessionsPage: async ({ page }, use) => use(new SessionsPage(page)),
  sessionDetailsPage: async ({ page }, use) => use(new SessionDetailsPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  notificationsPanel: async ({ page }, use) => use(new NotificationsPanel(page)),
});

export { expect };
