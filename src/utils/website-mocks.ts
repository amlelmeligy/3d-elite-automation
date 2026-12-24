import { Page, Request } from '@playwright/test';
import { env } from '../config/env';
import { FAKE_SESSION_ID, FAKE_CLIENT_ID, MEASUREMENTS } from '../data/website';

const API_HOST = new URL(env.apiUrl).host;
const SITE_HOST = new URL(env.websiteUrl).host;
/** Non-GET calls that the guard lets through (auth only – the logout test uses its own fresh session). */
const ALLOWED_WRITES = [/\/employee\/login$/, /\/employee\/logout$/];

/**
 * SAFETY NET (installed automatically by src/fixtures/website.ts):
 * aborts every non-GET request to the API or to any third-party host (e.g. the paid scan engine),
 * except login/logout. Specs register their own mocks AFTER this, and Playwright runs the most
 * recently registered route first, so explicit mocks win and everything else is blocked.
 * Returns the list of blocked requests ("METHOD url") so a spec can assert nothing was attempted.
 */
export async function installWriteGuard(page: Page): Promise<string[]> {
  const blocked: string[] = [];
  await page.route(
    (url) => url.host !== SITE_HOST,
    async (route) => {
      const req = route.request();
      if (['GET', 'HEAD', 'OPTIONS'].includes(req.method())) return route.fallback();
      const url = new URL(req.url());
      if (url.host === API_HOST && ALLOWED_WRITES.some((re) => re.test(url.pathname))) return route.fallback();
      blocked.push(`${req.method()} ${req.url()}`);
      return route.abort('blockedbyclient');
    },
  );
  return blocked;
}

/** Captured requests of a mock, newest last. */
export type Captured = { method: string; url: string; body: any }[];
const capture = (list: Captured, req: Request) =>
  list.push({ method: req.method(), url: req.url(), body: req.postDataJSON?.() ?? null });

const ok = (data: unknown, message = 'ok') => ({ json: { success: true, message, data } });

/** Mocks POST /employee/clients (create customer) with a fake success. */
export async function mockCreateCustomer(page: Page, name: string, phone: string): Promise<Captured> {
  const calls: Captured = [];
  await page.route(/\/api\/employee\/clients$/, async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    capture(calls, route.request());
    await route.fulfill(
      ok(
        { id: FAKE_CLIENT_ID, code: '9999', name, initials: 'AT', phone: phone.replace(/^0/, ''), dial_code: '+966', full_phone: `+966${phone.replace(/^0/, '')}`, notes: null, last_approved_date: null },
        'تم إضافة العميل بنجاح.',
      ),
    );
  });
  return calls;
}

type FakeClient = { id: number; code: string; name: string; phone: string };

/** Builds a fake manual session payload shaped like GET /employee/sessions/:id. */
export function fakeManualSession(client: FakeClient, status: 'ready_for_review' | 'approved' = 'ready_for_review', tailorValue: number | null = null) {
  const approved = status === 'approved';
  return {
    id: FAKE_SESSION_ID,
    method: { value: 'manual', label: 'قياس يدوي', color: 'gray' },
    status: approved
      ? { value: 'approved', label: 'معتمدة', color: 'success', hint: 'محفوظة ومقفلة في السجل' }
      : { value: 'ready_for_review', label: 'جاهزة للمراجعة', color: 'warning', hint: 'بانتظار مراجعتك واعتمادك' },
    is_locked: approved,
    tailor_value_max: 400,
    client: { id: client.id, code: client.code, name: client.name, phone: client.phone, dial_code: '+966', full_phone: `+966${client.phone}` },
    employee: { id: 8, name: 'AT employee' },
    height_cm: 175,
    weight_kg: 80,
    weight_check: null,
    consent_given: false,
    rejection: null,
    created_at: '24 ديسمبر 2026، 5:44م',
    created_at_label: 'الآن',
    result_at: null,
    approved_at: approved ? '24 ديسمبر 2026، 6:00م' : null,
    approved_date: approved ? '24 ديسمبر 2026' : null,
    file: { is_ready: approved, is_downloaded: false, downloaded_at: null },
    values: MEASUREMENTS.map((m) => ({
      ...m,
      unit: 'cm',
      is_required: true,
      range_label: `المدى ${m.min_value}–${m.max_value} سم · مطلوب`,
      is_measured_by_engine: true,
      body_value: null,
      engine_value: null,
      engine_uncertainty: null,
      is_uncertain: false,
      tailor_value: tailorValue,
      is_missing: tailorValue === null,
      is_out_of_range: false,
      is_out_of_range_confirmed: false,
      needs_confirmation: false,
      is_edited: false,
      note: 'قياس يدوي',
    })),
  };
}

/**
 * Mocks the whole manual-measurement backend for one fake session:
 * POST /employee/sessions/manual, GET/PUT /employee/sessions/{fake}/..., POST .../approve.
 * Nothing reaches the server. After approve, the fake session flips to "approved" (locked).
 */
export async function mockManualSession(page: Page, client: FakeClient) {
  const calls = { create: [] as Captured, values: [] as Captured, approve: [] as Captured };
  let session = fakeManualSession(client);
  await page.route(new RegExp(`/api/employee/sessions(/manual|/${FAKE_SESSION_ID}(/.*)?)$`), async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path.endsWith('/manual')) capture(calls.create, req);
    else if (path.endsWith('/values')) capture(calls.values, req);
    else if (path.endsWith('/approve')) {
      capture(calls.approve, req);
      session = fakeManualSession(client, 'approved', 50);
    }
    await route.fulfill(ok(session));
  });
  return calls;
}

/** Mocks POST /employee/language (saving the UI language on the profile). */
export async function mockLanguageSave(page: Page): Promise<Captured> {
  const calls: Captured = [];
  await page.route(/\/api\/employee\/language$/, async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    capture(calls, route.request());
    await route.fulfill(ok(null, 'تم تحديث اللغة.'));
  });
  return calls;
}

/** Mocks POST /employee/change-password with a fake success. */
export async function mockChangePassword(page: Page): Promise<Captured> {
  const calls: Captured = [];
  await page.route(/\/api\/employee\/change-password$/, async (route) => {
    capture(calls, route.request());
    await route.fulfill(ok(null, 'تم تغيير كلمة المرور بنجاح.'));
  });
  return calls;
}
