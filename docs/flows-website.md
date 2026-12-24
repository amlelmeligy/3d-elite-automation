# Employee website – flows

Site: {WEBSITE_URL} (Nuxt, Arabic RTL by default, EN toggle). Project: `website` (storageState `.auth/employee.json`, logged-in automation employee).
Page objects: `src/pages/website/*` · fixture: `src/fixtures/website.ts` · mocks: `src/utils/website-mocks.ts` · read-only API client: `src/utils/website-api.ts` · data: `src/data/website.ts`.

## Safety net
`src/fixtures/website.ts` installs a **write guard** (auto fixture) in every website test: every non-GET request to the API or to a third-party host is aborted, except `/employee/login` and `/employee/logout`. Each spec adds explicit mocks for the writes it exercises; mocks run first, everything else is blocked. `blockedWrites` lists blocked calls; many tests assert it is empty (nothing tried to write).
`@write` tests switch the guard off (`test.use({ writeGuard: false })`) and are skipped unless `ALLOW_WRITE=1` (`requireWrite`).

Tags: `@smoke` critical · `@regression` · `@mocked` network mocked · `@write` creates real data (skipped by default).

## 1. Auth – `tests/website/auth.spec.ts` (fresh context, no storageState)
- login page renders with phone, password and submit `@smoke`
- shows required error when submitting an empty form `@regression`
- shows validation error for phone not starting with 05 `@regression`
- shows validation error for a too-short phone `@regression`
- shows an error for invalid credentials (non-existent phone 0500000999, API 422) `@regression`
- redirects a protected route to /login?redirect=… when not authenticated `@smoke`
- logs in successfully and lands on /dashboard `@smoke`
- logs out from the account menu and protects the dashboard again (own fresh login, never the shared token) `@smoke`

## 2. Home – `tests/website/home.spec.ts`
- greets the logged-in employee by name `@smoke`
- shows the main navigation links `@smoke`
- daily summary shows the three status widgets linking to filtered sessions `@regression`
- daily summary counts match the /employee/home API `@regression`
- collapses and expands the daily summary sidebar `@regression`
- new-measurement CTA opens the measurement wizard (smart/manual links) `@smoke`
- client search box sends the query to the customers page `@regression`
- shows recent clients and recent sessions sections `@regression`

## 3. Customers – `tests/website/customers.spec.ts`
- customer list loads with count, cards and pagination `@smoke`
- switches between cards and table view `@regression`
- finds a customer by name / code / phone (3 tests) `@regression`
- shows an empty state when no customer matches `@regression`
- opens customer details with latest measurements and sessions history `@smoke`
- shows a 404 page for a non-existent customer `@regression`
- Add customer: required errors on empty save `@regression`
- Add customer: rejects phone "0612345678" and "0512" (2 tests) `@regression`
- Add customer: cancel closes the dialog without saving `@regression`
- Add customer: saves a valid customer and shows a success toast (POST /employee/clients mocked, payload asserted) `@mocked`
- Add customer: creates a real "AT-" customer `@write`

## 4. New measurement – manual – `tests/website/measurement-manual.spec.ts`
- step 1 renders with client picker, disabled body fields and manual method preselected `@smoke`
- picks a client from the search results (+ change client) `@regression`
- preselects the client from ?customer= `@regression`
- validates height (50–250 cm) and weight (10–300 kg) ranges `@regression`
- cancel link returns to the home page `@regression`
- full manual flow: start session → 6 value inputs with ranges → out-of-range warning/confirm → fix → approve dialog (back / confirm) → locked result. POST sessions/manual, PUT …/values, POST …/approve all mocked `@mocked`
- starts a real manual session for a new AT- customer and saves values (stops before approval) `@write`

## 5. New measurement – smart (photo) – `tests/website/measurement-smart.spec.ts`
Runs as Pixel 7 with a fake camera (capture screen is phone-only). Never presses the shutter, never uploads; `afterEach` asserts no write/scan request was even attempted.
- smart method is preselected and shows the consent checkbox `@smoke`
- requires client consent before continuing `@regression`
- switching to manual hides the consent checkbox `@regression`
- instructions screen ("قبل التصوير") requires all capture conditions `@regression`
- opens the camera on the front photo step and closes it without capturing `@regression`
- desktop browsers cannot start a smart scan (mobile-only notice, continue disabled) `@regression`

## 6. Sessions – `tests/website/sessions.spec.ts` (read-only)
- session list loads with status tabs and cards `@smoke`
- tab counters match /employee/sessions status_counts `@regression`
- filters by status tab: every card carries that status `@regression`
- shows an empty state for a status with no sessions `@regression`
- paginates to page 2 `@regression`
- switches to table view with the expected columns `@regression`
- approved session details are read-only (locked, no inputs, no approve) and match the API values `@smoke`
- opens a session from the list `@regression`
- shows a 404 page for a non-existent session `@regression`
(The approve dialog is covered with a fully mocked session in flow 4. There is no search box on the sessions page.)

## 7. Account – `tests/website/account.spec.ts`
- shows the profile name and phone as read-only fields from /employee/profile `@smoke`
- switches the language to English (LTR) and back to Arabic (RTL) – POST /employee/language mocked `@regression`
- header EN toggle switches the whole site to LTR `@regression`
- change password: required errors on empty submit `@regression`
- change password: requires at least 8 characters `@regression`
- change password: confirmation must match `@regression`
- change password: show-password toggle reveals the value `@regression`
- change password: valid form is submitted and success is shown (POST /employee/change-password mocked) `@mocked`

## 8. Notifications – `tests/website/notifications.spec.ts`
- opens the notifications panel and the list renders (single visit: the GET marks notifications as read) `@smoke`

## 9. API contract – `tests/website/api.spec.ts` (GET only)
- GET /employee/home returns employee + today summary `@smoke`
- GET /employee/profile returns the profile `@regression`
- GET /employee/clients returns a paginated list `@regression`
- GET /employee/clients?search= filters by phone `@regression`
- GET /employee/sessions returns status counts and sessions `@regression`
- GET /employee/sessions/:id returns values with ranges `@regression`
- GET /employee/measurement-quota returns quota numbers `@regression`
- GET of an unknown session returns 404 `@regression`
- GET home / profile / clients / sessions / measurement-quota without a token returns 401 (5 tests) `@regression`
- an invalid Bearer token returns 401 `@regression`

## Not automated
- Taking the photos / smart scan / engine result: paid quota – the flow stops at the camera screen.
- Approving or rejecting a real session: forbidden on the live environment (mocked only).
- Downloading an approved session file: the employee UI shows no download action (only the locked state).
- Cleaning up `@write` data: the employee UI has no delete; AT- customers/sessions must be removed from the admin dashboard.
