import { APIRequestContext } from '@playwright/test';
import { test, expect } from '../../src/fixtures/landing';
import { env } from '../../src/config/env';
import { CONTACT_TOPICS, LANDING_API } from '../../src/data/landing';

/** GET-only health checks of the public API that feeds the landing site. */
async function getJson(request: APIRequestContext, path: string, lang = 'ar') {
  const res = await request.get(`${env.apiUrl}${path}`, { headers: { Accept: 'application/json', 'Accept-Language': lang } });
  expect(res.status(), `GET ${path}`).toBe(200);
  expect(res.headers()['content-type']).toContain('application/json');
  const json = await res.json();
  expect(json).toMatchObject({ success: true, message: expect.any(String), data: expect.any(Object) });
  return json.data;
}

const str = expect.any(String);
const num = expect.any(Number);

test.describe('Public API health', () => {
  test('GET /landing returns all home sections @regression @api', async ({ request }) => {
    const data = await getJson(request, LANDING_API.landing);
    expect(data).toMatchObject({
      seo: { title: str, description: str },
      hero: { title: str, description: str, buttons: expect.any(Array) },
      how_it_works: { title: str, steps: expect.any(Array), features: expect.any(Array) },
      benefits: { title: str, cards: expect.any(Array) },
      statement: { title: str },
      employees: { title: str, button: { label: str, url: str } },
      faq: { title: str, items: expect.any(Array) },
      cta: { title: str, buttons: expect.any(Array) },
    });
    expect(data.how_it_works.steps).toHaveLength(4);
    for (const b of data.hero.buttons) expect(b).toMatchObject({ label: str, url: str });
    expect(data.faq.items.length).toBeGreaterThan(0);
  });

  test('GET /setting returns support contacts and location @regression @api', async ({ request }) => {
    const { setting } = await getJson(request, LANDING_API.setting);
    expect(setting).toMatchObject({
      support_email: expect.stringMatching(/^[^@\s]+@[^@\s]+\.[^@\s]+$/),
      support_phone: expect.stringMatching(/^\+966\d{9}$/),
      support_whatsapp: expect.stringMatching(/^\+966\d{9}$/),
      location: { description: str, latitude: num, longitude: num, map_url: expect.stringMatching(/^https:\/\//) },
    });
  });

  test('GET /faqs returns a non-empty list of questions/answers @regression @api', async ({ request }) => {
    const { faqs } = await getJson(request, LANDING_API.faqs);
    expect(faqs.length).toBeGreaterThan(0);
    for (const f of faqs) expect(f).toMatchObject({ id: num, question: str, answer: str });
  });

  test('GET /faqs is localised by Accept-Language @regression @api', async ({ request }) => {
    const ar = (await getJson(request, LANDING_API.faqs, 'ar')).faqs[0].question as string;
    const en = (await getJson(request, LANDING_API.faqs, 'en')).faqs[0].question as string;
    expect(ar).toMatch(/[\u0600-\u06FF]/);
    expect(en).toMatch(/^[\x20-\x7E]+$/);
  });

  test('GET /pages/contact returns the contact page content @regression @api', async ({ request }) => {
    const data = await getJson(request, LANDING_API.contactPage);
    expect(data).toMatchObject({ slug: 'contact', title: str, summary: str, seo: { title: str, description: str } });
  });

  for (const [path, slug] of [
    [LANDING_API.privacyPage, 'privacy-policy'],
    [LANDING_API.termsPage, 'terms-and-conditions'],
  ] as const) {
    test(`GET ${path} returns numbered sections @regression @api`, async ({ request }) => {
      const data = await getJson(request, path);
      expect(data).toMatchObject({ slug, title: str, summary: str, is_draft: expect.any(Boolean), seo: { title: str }, sections: expect.any(Array) });
      expect(data.sections.length).toBeGreaterThan(0);
      for (const s of data.sections) expect(s).toMatchObject({ id: str, number: str, title: str, body: str });
    });
  }

  test('GET /landing/contact-topics returns the topic list @regression @api', async ({ request }) => {
    const { topics } = await getJson(request, LANDING_API.contactTopics);
    for (const t of topics) expect(t).toMatchObject({ value: str, label: str });
    expect(topics.map((t: { value: string }) => t.value)).toEqual(CONTACT_TOPICS.map((t) => t.value));
  });

  test('GET /pages/<unknown> returns 404 @regression @api', async ({ request }) => {
    const res = await request.get(`${env.apiUrl}/pages/does-not-exist-at`, { headers: { Accept: 'application/json' } });
    expect(res.status()).toBe(404);
  });
});
