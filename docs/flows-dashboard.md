# Admin dashboard flows – 3D Elite

App: {DASHBOARD_URL}/admin (Laravel Filament 4 + Livewire, Arabic RTL).
Playwright project: `dashboard` (admin storageState `.auth/admin.json`). Run: `npm run test:dashboard`.

## Safety (live environment)
- Every dashboard test runs behind an auto **Livewire write guard** (`src/utils/dashboard-livewire-guard.ts`, fixture `livewireGuard`):
  any `POST /livewire/update` that would persist data (`save`, `create`, `delete`, `restore`, `callMountedAction`,
  inline table edits, `downloadMeasurementFile`, approve/reject…) is aborted. Page boot, search, filters, tabs, exports and modals still work.
- Create-validation tests opt in to `create` only (`test.use({ allowedLivewireCalls: ['create'] })`) and submit an EMPTY form → server validation, nothing stored; the list total is compared before/after.
- `@write` CRUD tests need `ALLOW_WRITE=1` (`requireWrite` fixture), use the `AT-` prefix and delete the record at the end.
- Never clicked: save / delete / approve / reject / "تنزيل ملف المقاسات" (it marks the file as downloaded) / "ورقة المقاسات PDF" / notification send.
- Auth negative tests use the non-existent email `nobody-at@example.com`; logout happens only in its own fresh login.

## Page objects (`src/pages/dashboard`)
| Class | Covers |
|---|---|
| `DashboardBasePage` | sidebar groups/links, breadcrumbs, global search, user menu/logout, header actions, field errors, error-page check |
| `FilamentTable` | columns, rows, column texts, search (debounced), tabs + badge counts, filters panel, pagination total, empty state, row actions |
| `ResourcePage` | generic Filament resource (list / create / view / edit) – used for CMS, users, roles, dictionary |
| `EmployeesPage`, `ClientsPage` | resource + form inputs |
| `MeasurementSessionsPage` | list, export menu, session view (values table, header actions) |
| `ReportsPage` | reports page (KPIs, per-employee table, export buttons) |
| `SettingsPage` | single-form settings pages (general settings, engine settings, profile) |
| `AdminLoginPage` | `/auth/login` |

Fixtures (`src/fixtures/dashboard.ts`): `adminLogin`, `shell`, `employees`, `clients`, `sessions`, `reports`, `resource(config)`, `settings(path, title)`, `pageErrors`, `livewireGuard` (auto), option `allowedLivewireCalls`.

## Flows

### 1. Auth – `tests/dashboard/auth.spec.ts` (fresh context, no storageState)
- redirects /admin to the login page when unauthenticated – `@smoke`
- redirects a deep admin URL to the login page when unauthenticated
- login page renders its form – `@smoke`
- password reveal toggle shows the typed password
- blocks submitting an empty form (required fields)
- blocks an email without "@" (format validation)
- requires the password when only the email is filled
- shows an error for wrong credentials (unknown email)
- logs in with valid admin credentials and logs out – `@smoke`

### 2. Navigation – `tests/dashboard/navigation.spec.ts`
- sidebar shows every navigation group – `@smoke`
- opens "<page>" from the sidebar with its heading and no error – data-driven over 17 sidebar pages (`SIDEBAR_PAGES`) – `@smoke`
- profile page opens from the user menu
- every page answers HTTP 200 on direct load
- list pages show "<resource> / القائمة" breadcrumbs
- breadcrumb link returns from a record page to its list
- global search finds a client and opens its record
- global search shows an empty message for unknown text
- sidebar groups expand to reveal their links

### 3. Employees – `tests/dashboard/employees.spec.ts`
- list shows the expected columns and at least one employee – `@smoke`
- every row shows a name and a Saudi phone number
- sessions column holds non-negative numbers
- search by name narrows the list to matching employees
- search by phone digits finds the employee
- search with unknown text shows the empty state
- "active" filter: yes + no counts add up to the total
- view page shows the employee and session summary
- edit page loads with the current values (not saved)
- create form: submitting empty shows required errors and creates nothing
- cancel on the create page returns to the list
- CRUD: creates, edits and deletes an AT- employee – `@write` (skipped unless ALLOW_WRITE=1)

### 4. Clients – `tests/dashboard/clients.spec.ts`
- list shows the expected columns and clients – `@smoke`
- every row has a code, a name and a +966 phone
- search by name / code / phone finds the client (3 tests)
- search with unknown text shows the empty state
- "has approved measurements" filter: yes + no add up to the total
- date filter in the future returns no clients and reset restores the list
- view page shows client data and its sessions relation (relation rows = "الجلسات" count)
- a session in the client relation opens the session page
- edit page loads with the current values (not saved)
- create form: submitting empty shows required errors and creates nothing
- export menu offers Excel and CSV
- CRUD: creates, edits and deletes an AT- client – `@write` (skipped unless ALLOW_WRITE=1)

### 5. Measurement sessions – `tests/dashboard/measurement-sessions.spec.ts`
- list shows status tabs, columns and rows – `@smoke`
- tab counts are numbers and "الكل" equals the sum of the other tabs
- "الكل" tab count equals the table total
- "معتمدة" tab shows only approved sessions and matches its badge
- "مرفوضة" tab shows only rejected sessions and matches its badge
- rejected sessions show a rejection reason
- empty tabs show the empty state
- method filter: smart + manual add up to all sessions
- search by client code narrows the list
- session view shows client, status, employee and measurement values
- approved session offers the measurements file download and no approve/reject (button checked, not clicked)
- approved rows offer "تنزيل ملف المقاسات" in the list
- export "جلسات القياس — CSV" downloads a CSV file (direct download, read-only)

### 6. Reports – `tests/dashboard/reports.spec.ts`
- reports page renders KPIs, breakdowns and the per-employee table – `@smoke`
- filters form offers period, employee, method and status
- per-employee totals equal smart + manual and approved + rejected never exceed the total
- home dashboard shows KPI cards and charts with consistent totals
- "آخر الجلسات" widget links to the sessions list

### 7. Measurement setup (READ ONLY) – `tests/dashboard/measurement-setup.spec.ts`
- dictionary lists the 6 thobe measurements with their columns – `@smoke`
- dictionary min value is lower than max value for every measurement
- dictionary edit page loads the measurement in a 2-step wizard (not saved)
- engine mapping shows a numeric ease input per measurement
- pattern mapping shows the pattern-program name for each measurement
- engine settings page shows quota and input-limit fields with valid values

### 8. Landing CMS & communication – `tests/dashboard/landing-cms.spec.ts`
- landing sections list renders and an edit page loads its texts (not saved)
- landing sections list has no create or delete action
- pages list renders and the edit wizard loads the page titles (not saved)
- FAQs list renders with question, answer, placement and active columns
- FAQs placement filter "داخل موقع القياس فقط" returns only site FAQs
- FAQs placement filter offers every placement used in the list – **known issue** (`test.fail`)
- FAQ edit page loads the question in both languages (not saved)
- contact messages list renders with its columns and filters
- an already-read contact message opens in a view modal (only read messages are opened)
- notifications list renders recipient, title and sent-at
- notifications create form opens (nothing sent)

### 9. Settings & profile (READ ONLY) – `tests/dashboard/settings-profile.spec.ts`
- general settings shows contact and measurements-file sections – `@smoke`
- general settings has valid stored support contacts
- general settings shows the map location picker
- profile shows the admin data with empty password fields
- profile name matches the greeting on the home dashboard

### 10. Roles & users (READ ONLY) – `tests/dashboard/roles-users.spec.ts`
- roles list renders with name, users count, permissions and updated date – `@smoke`
- role edit page shows the permission groups per resource (not saved)
- roles "users count" link opens the users list filtered by that role
- users list shows name, email and roles

## Known issues (kept as `test.fail`)
- **FAQ placement filter has no "كلاهما" option** – the FAQ list shows placement "كلاهما" for 5/6 FAQs, but the "يظهر في" filter only offers الكل / الصفحة التعريفية فقط / داخل موقع القياس فقط, so FAQs shown in both places cannot be filtered (filter "الصفحة التعريفية فقط" returns 0 rows).

## Not automated (and why)
- Approve / reject a session, save any form, delete records, send notifications – forbidden on the live environment (guarded).
- "تنزيل ملف المقاسات" and "ورقة المقاسات PDF" downloads – the action writes the "file downloaded" flag/action log on real sessions; only presence is checked.
- Reports "تصدير Excel / PDF" – presence only (heavy server-side generation; sessions CSV export already covers the export path).
- Inline edits on engine/pattern mapping and FAQ "نشط" toggles – each change saves immediately.
- Login throttling / lockout – would need many failed attempts from the same IP and could block the team.
