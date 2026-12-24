/** Static data for the employee website tests. */

/** Dedicated automation employee (logged in by tests/setup/auth.setup.ts). */
export const EMPLOYEE = {
  name: 'عبدالرحمن العمري',
};

/** A phone number that does not belong to any account – used for the invalid-credentials test so the real account is never locked. */
export const NON_EXISTENT_PHONE = '0500000999';

/** Fake ids used by mocked flows. They never exist on the server. */
export const FAKE_SESSION_ID = 999_999;
export const FAKE_CLIENT_ID = 999_999;

/** Thobe measurement dictionary as served by GET /employee/sessions/:id (values[]), used to build mocked sessions. */
export const MEASUREMENTS = [
  { measurement_id: 1, code: 'thobe_length', name: 'طول الثوب', min_value: 90, max_value: 175, ease: 5 },
  { measurement_id: 2, code: 'chest', name: 'الصدر', min_value: 70, max_value: 150, ease: 12 },
  { measurement_id: 3, code: 'shoulder', name: 'الكتف', min_value: 30, max_value: 60, ease: 0 },
  { measurement_id: 4, code: 'sleeve_length', name: 'طول الكم', min_value: 35, max_value: 75, ease: 0 },
  { measurement_id: 5, code: 'neck', name: 'الرقبة', min_value: 28, max_value: 55, ease: 0 },
  { measurement_id: 6, code: 'waist', name: 'الوسط', min_value: 60, max_value: 160, ease: 0 },
] as const;

/** Valid in-range tape values (cm) keyed by the Arabic label shown in the UI. */
export const VALID_TAPE_VALUES: Record<string, number> = {
  'طول الثوب': 150,
  'الصدر': 110,
  'الكتف': 48,
  'طول الكم': 62,
  'الرقبة': 40,
  'الوسط': 100,
};

/** Session status values -> Arabic tab label prefix. */
export const SESSION_STATUSES = {
  processing: 'قيد التحليل',
  ready_for_review: 'جاهزة للمراجعة',
  approved: 'معتمدة',
  rejected: 'مرفوضة',
} as const;
export type SessionStatus = keyof typeof SESSION_STATUSES;

/** Builds a unique "AT-" prefixed name and a random 05XXXXXXXX phone for @write tests. */
export function uniqueCustomer() {
  const stamp = Date.now().toString().slice(-7);
  return { name: `AT-Customer ${stamp}`, phone: `059${stamp}` };
}
