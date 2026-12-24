# Conventions – 3D Elite automation

## Stack
- Playwright Test 1.66 + TypeScript, Page Object Model.
- Projects (see `playwright.config.ts`): `setup` (logs in, saves `.auth/*.json`), `landing-desktop`, `landing-mobile` (only tests tagged `@smoke` or `@responsive`), `website` (employee storageState), `dashboard` (admin storageState).
- Env and URLs come from `src/config/env.ts` (`.env`). Never hard-code credentials, never print them.

## Folders
```
src/pages/landing/*.ts     page objects for the public landing site
src/pages/website/*.ts     page objects for the employee website (Nuxt)
src/pages/dashboard/*.ts   page objects for the admin dashboard (Filament)
src/pages/BasePage.ts      shared helpers (goto + hydration wait, toast, etc.)
src/fixtures/<area>.ts     test.extend(...) registering that area's page objects; re-export test/expect
src/utils/                 helpers (mocks, data builders, api)
src/data/                  static test data (JSON / TS)
tests/<area>/*.spec.ts     specs, one file per flow
docs/flows-<area>.md       flow list for the area (what each spec covers)
```
Each area owns ONLY its own folders + its own fixture file (`src/fixtures/landing.ts`, `website.ts`, `dashboard.ts`). Do not edit other areas' files or the config/setup without coordinating.

## Writing tests
- One spec file per flow, `test.describe('<Flow name>')`, test titles in English, describe the behaviour ("shows validation error for phone not starting with 05").
- Tags in the title: `@smoke` (critical, fast), `@regression`, `@responsive`, `@mocked` (network mocked), `@write` (creates real data).
- Prefer role/label/text locators (`getByRole`, `getByLabel`, `getByText`); the UI is Arabic (RTL) by default — use the Arabic visible text. Fall back to stable CSS only if needed.
- Nuxt pages: wait for hydration before typing (`waitUntil: 'networkidle'` or wait for an interactive element), and use `pressSequentially` for masked inputs (phone).
- Web-first assertions only (`expect(locator).toBeVisible()`), no fixed `waitForTimeout` unless unavoidable (and then commented).
- Tests must be independent and parallel-safe. Keep server load low (no loops of hundreds of requests).

## Safety rules (live environment!)
- Default mode is SAFE (`ALLOW_WRITE=0`). A test that would create/change/delete real data must either:
  - **mock** the write request with `page.route(...)` and assert the UI behaviour (`@mocked`), or
  - use the `requireWrite` fixture so it is skipped unless `ALLOW_WRITE=1` (`@write`). Write tests must name their data with the prefix `AT-` and clean up after themselves when the UI allows.
- NEVER trigger a real smart/photo measurement (3DLOOK / SnapMeasure): it costs paid quota. Smart flow tests must mock the upload/scan endpoints completely, or stop before submitting.
- Never approve/reject real sessions, never change settings, roles, measurement dictionary/engine settings, never delete existing records, never send real notifications, contact messages or SMS.
- Do not hit `GET /employee/notifications` repeatedly (it marks notifications as read) – one visit in one test is fine.

## Running
`npm test`, `npm run test:smoke`, `npm run test:landing|website|dashboard`, `npm run report`.
