import fs from 'fs';
import { APIRequestContext, APIResponse } from '@playwright/test';
import { env, AUTH } from '../config/env';

/** Reads the employee Bearer token from the saved storageState (cookie `auth_token`). */
export function readEmployeeToken(): string {
  const state = JSON.parse(fs.readFileSync(AUTH.employee, 'utf8')) as { cookies: { name: string; value: string }[] };
  const cookie = state.cookies.find((c) => c.name === 'auth_token');
  if (!cookie) throw new Error(`auth_token cookie not found in ${AUTH.employee} – run the setup project first`);
  return decodeURIComponent(cookie.value).replace(/^"|"$/g, '');
}

/** Builds an absolute employee API url, e.g. apiUrl('/employee/home'). */
export function apiUrl(path: string): string {
  return env.apiUrl.replace(/\/$/, '') + path;
}

/**
 * Thin READ-ONLY client for the employee API (GET only – never add write calls here).
 * Used by the API contract spec and by UI specs that need live data (e.g. a customer id).
 */
export class EmployeeApi {
  constructor(private readonly request: APIRequestContext, private readonly token: string = readEmployeeToken()) {}

  get(path: string, token: string | null = this.token): Promise<APIResponse> {
    const headers: Record<string, string> = { Accept: 'application/json', 'Accept-Language': 'ar' };
    if (token) headers.Authorization = `Bearer ${token}`;
    return this.request.get(apiUrl(path), { headers });
  }

  async json<T = any>(path: string): Promise<T> {
    const res = await this.get(path);
    if (!res.ok()) throw new Error(`GET ${path} -> ${res.status()}`);
    return (await res.json()) as T;
  }

  /** First customer of the shop, or null when the list is empty. */
  async firstClient(): Promise<{ id: number; code: string; name: string; phone: string } | null> {
    const body = await this.json('/employee/clients?per_page=1');
    return body.data.clients.items[0] ?? null;
  }

  /** First session with the given status, or null. */
  async firstSession(status?: string): Promise<{ id: number; client: { name: string } } | null> {
    const q = status ? `&status=${status}` : '';
    const body = await this.json(`/employee/sessions?per_page=1${q}`);
    return body.data.sessions.items[0] ?? null;
  }
}
