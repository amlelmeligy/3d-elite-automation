# 3D Elite – QA Automation

Automated end-to-end tests for **3D Elite**, a thobe-tailoring measurement system, built with **Playwright + TypeScript**.

| Part | What it is | Tests |
|---|---|---|
| Landing | Public website (home, contact, privacy, terms) | 106 (desktop + mobile) |
| Employee website | Login, customers, measurements, sessions, account | 75 |
| Admin dashboard | Employees, clients, sessions, reports, settings | 104 |

**Last full run:** 287 tests · 276 passed · 11 skipped · 0 failed · ~6 min

---

## Quick start

**1. Install** (once)
```bash
npm install
npx playwright install chromium
```

**2. Add the environment and accounts** (once)
Copy `.env.example` to `.env` and fill in the site URLs and the test accounts:
```
LANDING_URL=...
WEBSITE_URL=...
DASHBOARD_URL=...
API_URL=...
EMPLOYEE_PHONE=05XXXXXXXX
EMPLOYEE_PASSWORD=...
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
```
> `.env` holds URLs and passwords. It is ignored by git and must never be shared. Ask the QA lead for the values.

**3. Run**
```bash
npx playwright test --ui     # easiest: visual runner – tick the projects, press ▶ and watch
```

## Commands

| Command | Runs |
|---|---|
| `npm test` | All tests |
| `npm run test:smoke` | Critical tests only (fast) |
| `npm run test:landing` | Landing only |
| `npm run test:website` | Employee website only |
| `npm run test:dashboard` | Admin dashboard only |
| `npm run test:headed` | All tests with a visible browser |
| `npm run report` | Open the last HTML report |

> Always run commands from inside the `3d-elite-automation` folder.

## Safe by default

Tests run on the live environment, so by default **nothing real is created, changed or deleted**:
- Saves, approvals and form submissions are mocked or blocked.
- Smart (photo) measurement never takes a real scan – it uses paid engine quota.
- Tests tagged `@write` create real records and only run with `ALLOW_WRITE=1` (staging only).

## Project structure

```
tests/            one spec file per flow (landing / website / dashboard)
src/pages/        page objects – how each screen is used
src/fixtures/     shared test setup per area
src/data/         test data and expected texts
docs/             flows, conventions and the performance report
```

## Documents

| File | Content |
|---|---|
| [docs/FLOWS.md](docs/FLOWS.md) | All system flows (28) |
| [docs/flows-landing.md](docs/flows-landing.md) · [website](docs/flows-website.md) · [dashboard](docs/flows-dashboard.md) | Every test case, one per line |
| [docs/CONVENTIONS.md](docs/CONVENTIONS.md) | Coding and safety rules |
| [docs/performance/](docs/performance/) | Performance test report (PDF, environment URLs blurred) |

## Known issues found by the tests

These tests are marked `test.fail()`: they pass while the bug exists. When the bug is fixed the test will fail – then remove `test.fail()`.

| Area | Issue |
|---|---|
| Landing | No canonical URL / og:url on public pages |
| Landing | No hreflang tags for Arabic / English |
| Dashboard | FAQ "يظهر في" filter has no "كلاهما" option |

## When a test fails

1. Run `npm run report`.
2. Open the red test – it has the error, a screenshot, a video and a step-by-step trace.
3. Decide: product bug (report it) or the test needs updating.
