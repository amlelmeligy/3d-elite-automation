import { Page, Request } from '@playwright/test';
import { env } from '../config/env';
import { LANDING_API } from '../data/landing';

const apiOrigin = new URL(env.apiUrl).origin;

/**
 * Safety net for the live environment: aborts every non-GET request to the API
 * (contact submissions, analytics writes, …). GET requests pass through untouched.
 * Routes registered later (e.g. mockContactSubmit) take precedence over this one.
 * Returns the list of blocked requests so a test can assert nothing tried to write.
 */
export async function blockApiWrites(page: Page): Promise<Request[]> {
  const blocked: Request[] = [];
  await page.route(`${apiOrigin}/**`, async (route) => {
    const req = route.request();
    if (req.method() === 'GET' || req.method() === 'OPTIONS') return route.fallback();
    blocked.push(req);
    return route.abort('blockedbyclient');
  });
  return blocked;
}

export type MockedSubmit = {
  /** Requests the page sent to the (mocked) contact endpoint. */
  requests: Request[];
  /** Parsed JSON body of the last request. */
  lastBody(): Record<string, unknown> | undefined;
};

/**
 * Intercepts POST {API_URL}/landing/contact-us and fulfils it with a fake response.
 * The real endpoint is never reached.
 */
export async function mockContactSubmit(
  page: Page,
  response: { status?: number; body?: unknown } = {},
): Promise<MockedSubmit> {
  const requests: Request[] = [];
  const status = response.status ?? 200;
  const body = response.body ?? { success: true, message: 'تم إرسال استفسارك بنجاح', data: null };
  await page.route(`${env.apiUrl}${LANDING_API.contactSubmit}`, async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    requests.push(route.request());
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  return {
    requests,
    lastBody: () => {
      const last = requests.at(-1);
      return last ? (last.postDataJSON() as Record<string, unknown>) : undefined;
    },
  };
}
