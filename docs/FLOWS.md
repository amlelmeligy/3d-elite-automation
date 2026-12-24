# 3D Elite – System Flows

3D Elite has three parts. Every flow below is covered by one spec file (see `docs/flows-<area>.md` for the test cases).

| Part | URL | Users |
|---|---|---|
| Landing (public) | {LANDING_URL} | Visitors / customers |
| Employee website (Nuxt) | {WEBSITE_URL}/login → /dashboard | Shop employees & tailors |
| Admin dashboard (Filament) | {DASHBOARD_URL}/admin | Admin / management |

## End-to-end business flow

```
Admin creates employee ──► Employee logs in ──► Finds / adds client ──► New measurement
                                                                         ├─ Manual (tape)  ─┐
                                                                         └─ Smart (photos) ─┤ engine values + ease
                                                                                             ▼
                                         Ready for review ──► Tailor reviews values ──► Approve / Reject
                                                                                             ▼
                              Admin: sessions, reports, measurement file (.smis) download, notifications
```

## 1. Landing (public)
| # | Flow | What it checks |
|---|---|---|
| L1 | Home page | Hero, navigation, how it works, features, FAQ, CTAs, footer |
| L2 | Language switch | Arabic (RTL) ⇄ English (LTR) |
| L3 | Contact us | Form validation, topics, submit (mocked) |
| L4 | Privacy & Terms | Content pages and footer links |
| L5 | Go to employee login | Link from landing to /login |
| L6 | Not found | Unknown routes |
| L7 | SEO basics | Title, description, lang, canonical / hreflang |
| L8 | Responsive | Mobile menu, no horizontal overflow |
| L9 | Public API | /landing, /setting, /faqs, /pages/*, /landing/contact-topics |

## 2. Employee website
| # | Flow | What it checks |
|---|---|---|
| W1 | Authentication | Login validation (05…), wrong credentials, login, logout, protected routes |
| W2 | Home | Greeting, daily summary, search, recent clients / sessions |
| W3 | Customers | List, search (name / code / phone), details, add customer (mocked) |
| W4 | New measurement – manual | Client, height / weight, measurement inputs & ranges, submit (mocked) |
| W5 | New measurement – smart | Consent, instructions, photo step – **engine fully mocked, never real scan** |
| W6 | Sessions | List, status filters, details, review / approve UI (never real approve) |
| W7 | Account | Profile, language, change password (mocked) |
| W8 | Notifications | List renders (single visit – it marks as read) |
| W9 | Employee API | /employee/home, profile, clients, sessions, measurement-quota, 401 |

## 3. Admin dashboard
| # | Flow | What it checks |
|---|---|---|
| D1 | Authentication | Login validation, wrong credentials, login, logout, redirect |
| D2 | Navigation | Every sidebar page opens without errors |
| D3 | Employees | List, search, view, edit form, create validation (CRUD only with ALLOW_WRITE=1) |
| D4 | Clients | List, search, filters, view, create validation |
| D5 | Measurement sessions | Status tabs & counts, filters, view, file download, export |
| D6 | Reports | Charts / tables render |
| D7 | Measurement setup | Dictionary, engine mapping, pattern mapping, engine settings (read-only) |
| D8 | Landing CMS | Sections, pages, FAQs, contact messages, notifications (read-only) |
| D9 | Settings & profile | Render only |
| D10 | Roles & permissions | Render only |

## Safety
Tests run against the live environment, so the default run is read-only: anything that would create, change or send data is mocked or skipped (`ALLOW_WRITE=0`). Smart measurement is always mocked because it consumes paid engine quota.
