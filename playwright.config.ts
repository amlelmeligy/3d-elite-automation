import { defineConfig, devices } from '@playwright/test';
import { env, AUTH } from './src/config/env';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3, // keep load on the live server low
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    locale: 'ar-SA',
    timezoneId: 'Asia/Riyadh',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/ },
    { name: 'landing-desktop', testDir: './tests/landing', use: { ...devices['Desktop Chrome'], baseURL: env.landingUrl, viewport: { width: 1440, height: 900 } } },
    { name: 'landing-mobile', testDir: './tests/landing', grep: /@responsive|@smoke/, use: { ...devices['Pixel 7'], baseURL: env.landingUrl } },
    { name: 'website', testDir: './tests/website', dependencies: ['setup'], use: { ...devices['Desktop Chrome'], baseURL: env.websiteUrl, viewport: { width: 1440, height: 900 }, storageState: AUTH.employee } },
    { name: 'dashboard', testDir: './tests/dashboard', dependencies: ['setup'], use: { ...devices['Desktop Chrome'], baseURL: env.dashboardUrl, viewport: { width: 1440, height: 900 }, storageState: AUTH.admin } },
  ],
});
