# Landing flows – 3D Elite public site

Site: `{LANDING_URL}` (Nuxt, Arabic RTL default, EN via header toggle → cookie `lang`).
Public API: `{API_URL}`.

Page objects: `src/pages/landing/` (`LandingBasePage`, `HomePage`, `ContactPage`, `LegalPage`, `NotFoundPage`).
Fixture: `src/fixtures/landing.ts` (registers the page objects and **blocks every non-GET call to the API** for each page).
Data: `src/data/landing.ts`. Mocks: `src/utils/landing-mocks.ts` (`blockApiWrites`, `mockContactSubmit`).

Projects: `landing-desktop` runs everything; `landing-mobile` (Pixel 7) runs only `@smoke` and `@responsive`.

Run: `npm run test:landing` (or `npx playwright test --project=landing-desktop --project=landing-mobile`).

## Safety
- The contact form is **never** submitted for real: the success / error flows intercept `POST {API_URL}/landing/contact-us` with `page.route` (`@mocked`).
- Validation tests run client-side only; the fixture aborts any other non-GET request to the API, so a mistake cannot create data.
- API tests are GET-only.

## Flows

| # | Flow | Spec | Test cases | Tags |
|---|------|------|-----------|------|
| 1 | Home page | `tests/landing/home.spec.ts` | Hero renders title, badge, "contact us" + "see how it works" CTAs with correct hrefs | @smoke |
| | | | Footer shows privacy / terms / contact links and © line | @smoke |
| | | | Header lists 4 section anchors, staff login, EN toggle, logo → `/` | @regression |
| | | | Each header anchor (how-it-works, features, employees, faq) updates the hash and scrolls the section into view (4 tests) | @regression |
| | | | Hero "see how it works" scrolls to the section | @regression |
| | | | Hero "contact us" opens `/contact` | @regression |
| | | | "How it works": 4 steps, step 1 active by default, selecting a step activates it (aria-pressed) | @regression |
| | | | Features: title + 4 feature cards | @regression |
| | | | Employees section links to `/login` | @regression |
| | | | FAQ questions equal the `GET /faqs` API list | @regression |
| | | | FAQ accordion: first open by default, opening another closes it, open item can be collapsed | @regression |
| | | | Closing CTA links to `/contact` and `/login` | @regression |
| | | | Home loads with no console errors and no failed same-origin requests | @regression |
| 2 | Language switch AR ⇄ EN | `tests/landing/language.spec.ts` | Arabic is default (`dir=rtl`, `lang=ar-SA`) | @smoke |
| | | | Switching to EN: `dir=ltr`, `lang=en-US`, title / h1 / nav / footer translated, cookie `lang=en` | @regression |
| | | | EN persists on navigation (footer link) and after full reload of another page | @regression |
| | | | Switching back to AR restores rtl + Arabic texts, cookie `lang=ar` | @regression |
| | | | With `lang=en` cookie the server renders EN directly (SSR) | @regression |
| 3 | Contact page | `tests/landing/contact.spec.ts` | Form renders: topic, name, shop, phone, email (optional), message, consent, submit; phone `maxlength=10`, numeric | @smoke |
| | | | Breadcrumb "الرئيسية" goes home | @regression |
| | | | Topics dropdown options equal `GET /landing/contact-topics` labels | @regression |
| | | | Native select values equal API topic values | @regression |
| | | | Empty submit → required error on topic, name, shop, phone, message, consent; email not flagged; no request sent | @mocked @regression |
| | | | Phone too short → "يبدأ بـ 05" error | @regression |
| | | | Phone not starting with 05 → error | @regression |
| | | | Phone limited to 10 characters | @regression |
| | | | Valid 05xxxxxxxx phone → no phone error | @regression |
| | | | Invalid email → format error | @regression |
| | | | Message < 10 chars → error | @regression |
| | | | Choosing a topic clears the topic error | @regression |
| | | | Topic "موضوع آخر" reveals the "الموضوع" (subject) field | @regression |
| | | | Successful submit (mocked 200): exact JSON payload, success toast, form reset | @mocked @smoke |
| | | | Server error (mocked 500): error toast, no success, input kept | @mocked @regression |
| 4 | Privacy & Terms + footer | `tests/landing/legal-pages.spec.ts` | (privacy, terms) title + h1 + numbered sections rendered | @smoke |
| | | | (privacy, terms) TOC has 8 links, each target section + h2 exists | @regression |
| | | | (privacy, terms) clicking TOC entry 6 → `#section-6` in viewport | @regression |
| | | | (privacy, terms) "لديك سؤال؟" box links to `/contact` | @regression |
| | | | (privacy, terms) breadcrumb goes home | @regression |
| | | | Footer privacy / terms / contact links navigate to the right page (3 tests) | @smoke |
| | | | Footer logo returns home from `/terms` | @regression |
| 5 | Navigation to employee login | `tests/landing/employee-login-nav.spec.ts` | Header "تسجيل دخول الموظفين" → `/login` (title, h1, phone + password fields, submit) | @regression |
| | | | Employees-section button → `/login` | @regression |
| | | | Closing CTA staff login → `/login` | @regression |
| | | | Mobile header "دخول الموظفين" → `/login` | @responsive |
| 6 | 404 / unknown route | `tests/landing/not-found.spec.ts` | Unknown route → HTTP 404, "الصفحة غير موجودة" screen + back button | @smoke |
| | | | Nested unknown route (`/contact/does/not/exist`) → 404 | @regression |
| | | | 404 page has `robots: noindex` | @regression |
| | | | "العودة إلى الصفحة الرئيسية" returns home | @regression |
| 7 | SEO / meta | `tests/landing/seo.spec.ts` | Per page (home, contact, privacy, terms): title, `lang`, `dir`, viewport, robots index, description length, og:title/description/type, twitter card, single h1 (4 tests) | @regression |
| | | | Home og:image is an https URL that returns an image | @regression |
| | | | Canonical + og:url on every public page – **known issue, `test.fail()`** | @regression |
| | | | hreflang ar/en alternates – **known issue, `test.fail()`** | @regression |
| 8 | Responsive | `tests/landing/responsive.spec.ts` | Hamburger shown, desktop nav hidden, mobile "دخول الموظفين" visible | @responsive |
| | | | Menu opens with all links / language toggle, closes with close button | @responsive |
| | | | Menu closes with Escape | @responsive |
| | | | Menu anchor link → section in view, menu closed | @responsive |
| | | | Menu privacy link → `/privacy` | @responsive |
| | | | Language switch from the menu → EN | @responsive |
| | | | No horizontal overflow on `/`, `/contact`, `/privacy`, `/terms` (desktop + mobile, 4 tests) | @responsive |
| 9 | Public API health (GET only) | `tests/landing/public-api.spec.ts` | `GET /landing` 200 + all home sections shape | @regression @api |
| | | | `GET /setting` support email / +966 phones / location | @regression @api |
| | | | `GET /faqs` non-empty list of {id, question, answer} | @regression @api |
| | | | `GET /faqs` localised by Accept-Language (ar / en) | @regression @api |
| | | | `GET /pages/contact` slug/title/summary/seo | @regression @api |
| | | | `GET /pages/privacy-policy`, `/pages/terms-and-conditions` numbered sections (2 tests) | @regression @api |
| | | | `GET /landing/contact-topics` {value,label} list with the 4 known values | @regression @api |
| | | | `GET /pages/<unknown>` → 404 | @regression @api |

## Known issues (kept as `test.fail()`)
- **No canonical URL / og:url** on any public page.
- **No hreflang alternates**: AR and EN share one URL (language chosen by cookie), so the EN version is not discoverable by search engines.

## Not automated
- Real contact submission (forbidden on the live environment – covered by mocked tests only).
- Visual design / pixel comparison (no approved baselines yet).
- Topics fetch failure in the UI: topics are loaded server-side (SSR), so the browser cannot intercept that call.
