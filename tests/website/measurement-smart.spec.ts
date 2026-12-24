import { devices } from '@playwright/test';
import { test, expect } from '../../src/fixtures/website';
import { CapturePage } from '../../src/pages/website';

/*
 * SMART (photo) measurement – PAID QUOTA (3D engine). These tests NEVER take a photo and never submit:
 *  - the write guard (src/fixtures/website.ts) aborts every non-GET API / third-party request,
 *  - every test asserts that nothing even tried to write (blockedWrites is empty),
 *  - the flow stops at the camera screen; the shutter ("التقاط الصورة …") is never pressed.
 * The capture screen only works on a phone (tilt sensor), so this file runs as a Pixel 7 with a fake camera.
 */
const { defaultBrowserType: _ignored, ...pixel7 } = devices['Pixel 7'];
test.use({
  ...pixel7,
  permissions: ['camera'],
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
});

test.describe('New measurement – smart (photo)', () => {
  test.afterEach(async ({ blockedWrites }) => {
    expect(blockedWrites, 'smart flow must never send a write / scan request').toEqual([]);
  });

  test.beforeEach(async ({ newMeasurementPage: m, employeeApi }) => {
    const client = await employeeApi.firstClient();
    test.skip(!client, 'No customers');
    await m.goto({ method: 'smart', customer: client!.id });
  });

  test('smart method is preselected and shows the consent checkbox @smoke', async ({ newMeasurementPage: m }) => {
    await expect(m.smartRadio).toBeChecked();
    await expect(m.consent).toBeVisible();
    await expect(m.consent).not.toBeChecked();
  });

  test('requires client consent before continuing @regression', async ({ newMeasurementPage: m, page }) => {
    await m.fillBody('175', '80');
    await m.continueButton.click();
    await expect(m.formAlert).toHaveText('أكمل البيانات المطلوبة قبل المتابعة.');
    await expect(page.getByText('أكّد موافقة العميل على التصوير قبل القياس الذكي.')).toBeVisible();
    await expect(page).toHaveURL(/\/measurements\/new/);
  });

  test('switching to manual hides the consent checkbox @regression', async ({ newMeasurementPage: m }) => {
    await m.manualRadio.click({ force: true }); // custom radio covered by its card
    await expect(m.manualRadio).toBeChecked();
    await expect(m.consent).toBeHidden();
  });

  test('instructions screen requires all capture conditions @regression', async ({ newMeasurementPage: m, capturePage: c, page }) => {
    await m.fillBody('175', '80');
    await m.giveConsent();
    await m.continueButton.click();
    await expect(page).toHaveURL(/\/dashboard\/measurements\/capture/);
    await expect(c.heading('قبل التصوير')).toBeVisible();
    for (const name of CapturePage.CONDITIONS) await expect(c.condition(name)).not.toBeChecked();
    await expect(page.getByText('ثبّت الجوال بشكل عمودي')).toBeVisible();
    await c.startCapture.click();
    await expect(c.formAlert).toHaveText('أكّد كل شروط التصوير قبل البدء.');
    await expect(c.camera).toBeHidden();
  });

  test('opens the camera on the front photo step and closes it without capturing @regression', async ({ newMeasurementPage: m, capturePage: c, page }) => {
    await m.fillBody('175', '80');
    await m.giveConsent();
    await m.continueButton.click();
    await expect(c.heading('قبل التصوير')).toBeVisible();
    await c.checkAllConditions();
    await c.startCapture.click();
    // STOP HERE: camera UI only – the shutter is never pressed (pressing it leads to upload + paid scan).
    await expect(c.camera).toBeVisible();
    await expect(c.camera.getByText('الصورة 1 من 2 · أمامية')).toBeVisible();
    await expect(c.camera.getByText('قف مواجهًا للكاميرا داخل الإطار')).toBeVisible();
    await expect(c.camera.getByRole('button', { name: 'التقاط الصورة الأمامية' })).toBeVisible();
    await c.camera.getByRole('button', { name: 'إغلاق الكاميرا' }).click();
    await expect(c.camera).toBeHidden();
    await expect(page).toHaveURL(/\/measurements\/capture/);
  });
});

test.describe('New measurement – smart (photo) on desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, userAgent: devices['Desktop Chrome'].userAgent });

  test('desktop browsers cannot start a smart scan (mobile-only notice) @regression', async ({ newMeasurementPage: m, employeeApi, blockedWrites }) => {
    const client = await employeeApi.firstClient();
    test.skip(!client, 'No customers');
    await m.goto({ method: 'smart', customer: client!.id });
    await m.fillBody('175', '80');
    await m.giveConsent();
    await expect(m.mobileOnlyNotice).toBeVisible();
    await expect(m.continueButton).toBeDisabled();
    expect(blockedWrites).toEqual([]);
  });
});
