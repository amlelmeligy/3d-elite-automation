import { Page } from '@playwright/test';

/**
 * Safety net for the LIVE admin dashboard.
 *
 * Filament/Livewire sends every server action as POST /livewire/update with a JSON body
 * like {"components":[{"calls":[{"method":"save","params":[]}], ...}]}.
 * This guard aborts any request that would persist data (save/create/delete/approve/inline edits...)
 * so a mis-click in a read-only test can never change real records.
 * Page boot, table search/filters/tabs, exports and opening modals still go through.
 */

/** Livewire methods that persist data. */
const WRITE_METHODS = [
  'save',
  'create',
  'delete',
  'forceDelete',
  'restore',
  'approve',
  'reject',
  'callMountedAction', // confirms a modal action (delete, approve, reset password...)
  'updateTableColumnState', // inline-editable table cells / toggle columns
  'mountTableBulkAction',
];

/** Filament action names that do something on mount (no confirmation modal) or change state. */
const WRITE_ACTIONS = [
  'delete',
  'forceDelete',
  'restore',
  'approve',
  'reject',
  'downloadMeasurementFile', // marks the session file as downloaded (writes "نُزِّل الملف")
  'downloadMeasurementSheet',
  'activate',
  'deactivate',
  'resetPassword',
  'send',
];

export type LivewireGuard = {
  /** Calls that were blocked (method or method:action). */
  blocked: string[];
};

function extractCalls(body: string): string[] {
  try {
    const json = JSON.parse(body) as { components?: { calls?: { method: string; params?: unknown[] }[] }[] };
    const out: string[] = [];
    for (const c of json.components ?? []) {
      for (const call of c.calls ?? []) {
        const first = Array.isArray(call.params) && typeof call.params[0] === 'string' ? (call.params[0] as string) : '';
        out.push(call.method === 'mountAction' ? `mountAction:${first}` : call.method);
      }
    }
    return out;
  } catch {
    return [];
  }
}

function isWrite(call: string): boolean {
  if (call.startsWith('mountAction:')) {
    const action = call.slice('mountAction:'.length);
    return WRITE_ACTIONS.some((a) => action === a || action.toLowerCase().includes(a.toLowerCase()));
  }
  return WRITE_METHODS.includes(call);
}

/**
 * Installs the guard on a page.
 * @param allow calls that are allowed anyway, e.g. ['create'] for create-form validation tests,
 *              or ['*'] to disable the guard (only for @write tests).
 */
export async function installLivewireGuard(page: Page, allow: string[] = []): Promise<LivewireGuard> {
  const guard: LivewireGuard = { blocked: [] };
  if (allow.includes('*')) return guard;
  await page.route('**/livewire/update', async (route) => {
    const calls = extractCalls(route.request().postData() ?? '');
    const forbidden = calls.filter((c) => isWrite(c) && !allow.includes(c) && !allow.includes(c.split(':')[0]));
    if (forbidden.length) {
      guard.blocked.push(...forbidden);
      await route.abort('blockedbyclient');
      return;
    }
    await route.continue();
  });
  return guard;
}
