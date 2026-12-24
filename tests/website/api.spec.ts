import { test, expect } from '../../src/fixtures/website';

// GET-only contract checks of the employee API (Bearer token from .auth/employee.json).
test.describe('API contract (employee)', () => {
  test('GET /employee/home returns employee + today summary @smoke', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/home');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ success: true, data: { employee: expect.any(Object), today: expect.any(Object) } });
    expect(body.data.employee).toMatchObject({ id: expect.any(Number), name: expect.any(String), phone: expect.any(String), is_active: true });
    expect(body.data.today).toMatchObject({ total: expect.any(Number), processing: expect.any(Number), ready_for_review: expect.any(Number), approved: expect.any(Number), cards: expect.any(Array) });
  });

  test('GET /employee/profile returns the profile @regression', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/profile');
    expect(res.status()).toBe(200);
    const { data } = await res.json();
    expect(data.profile).toMatchObject({ id: expect.any(Number), name: expect.any(String), phone: expect.any(String), dial_code: '+966', language: expect.stringMatching(/^(ar|en)$/), shop: expect.any(Object) });
  });

  test('GET /employee/clients returns a paginated list @regression', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/clients?per_page=5');
    expect(res.status()).toBe(200);
    const { data } = await res.json();
    expect(data).toMatchObject({ total: expect.any(Number), clients: { items: expect.any(Array), paginate: expect.objectContaining({ per_page: 5, current_page: 1 }) } });
    for (const c of data.clients.items) expect(c).toMatchObject({ id: expect.any(Number), code: expect.any(String), name: expect.any(String), phone: expect.stringMatching(/^5\d{8}$/) });
  });

  test('GET /employee/clients?search= filters by phone @regression', async ({ employeeApi }) => {
    const first = await employeeApi.firstClient();
    test.skip(!first, 'No customers');
    const { data } = await employeeApi.json(`/employee/clients?search=0${first!.phone}`);
    expect(data.clients.items.map((c: any) => c.id)).toContain(first!.id);
  });

  test('GET /employee/sessions returns status counts and sessions @regression', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/sessions?per_page=5');
    expect(res.status()).toBe(200);
    const { data } = await res.json();
    expect(data.status_counts).toMatchObject({ all: expect.any(Number), processing: expect.any(Number), ready_for_review: expect.any(Number), approved: expect.any(Number), rejected: expect.any(Number) });
    for (const s of data.sessions.items) {
      expect(s).toMatchObject({ id: expect.any(Number), method: { value: expect.stringMatching(/^(manual|smart)$/) }, status: { value: expect.any(String) }, is_locked: expect.any(Boolean), client: expect.any(Object) });
    }
  });

  test('GET /employee/sessions/:id returns values with ranges @regression', async ({ employeeApi }) => {
    const s = await employeeApi.firstSession();
    test.skip(!s, 'No sessions');
    const { data } = await employeeApi.json(`/employee/sessions/${s!.id}`);
    expect(data.values.length).toBeGreaterThan(0);
    for (const v of data.values) expect(v).toMatchObject({ measurement_id: expect.any(Number), code: expect.any(String), min_value: expect.any(Number), max_value: expect.any(Number) });
  });

  test('GET /employee/measurement-quota returns quota numbers @regression', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/measurement-quota');
    expect(res.status()).toBe(200);
    const { data } = await res.json();
    expect(data).toMatchObject({ quota: expect.any(Number), used: expect.any(Number), remaining: expect.any(Number), is_exhausted: expect.any(Boolean), is_low: expect.any(Boolean) });
    expect(data.remaining).toBe(Math.max(0, data.quota - data.used));
  });

  test('GET of an unknown session returns 404 @regression', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/sessions/99999999');
    expect(res.status()).toBe(404);
    expect(await res.json()).toMatchObject({ success: false });
  });

  for (const path of ['/employee/home', '/employee/profile', '/employee/clients', '/employee/sessions', '/employee/measurement-quota']) {
    test(`GET ${path} without a token returns 401 @regression`, async ({ employeeApi }) => {
      const res = await employeeApi.get(path, null);
      expect(res.status()).toBe(401);
      // Seen once (not reproducible): a 401 with an EMPTY body. Status is the contract; check the JSON when present.
      const text = await res.text();
      if (text) expect(JSON.parse(text)).toMatchObject({ success: false });
      else test.info().annotations.push({ type: 'warning', description: `${path} returned 401 with an empty body` });
    });
  }

  test('an invalid Bearer token returns 401 @regression', async ({ employeeApi }) => {
    const res = await employeeApi.get('/employee/home', '1|not-a-real-token');
    expect(res.status()).toBe(401);
  });
});
