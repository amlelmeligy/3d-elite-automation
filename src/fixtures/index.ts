import { test as base, expect } from '@playwright/test';
import { env } from '../config/env';

/**
 * Shared fixtures. Page objects are registered here by each area
 * (landing / website / dashboard) so specs can do: test('...', async ({ loginPage }) => ...)
 */
type Fixtures = {
  /** Skips the current test unless ALLOW_WRITE=1 (real data would be created). */
  requireWrite: void;
};

export const test = base.extend<Fixtures>({
  requireWrite: async ({}, use, testInfo) => {
    testInfo.skip(!env.allowWrite, 'Creates real data – run with ALLOW_WRITE=1 on staging only');
    await use();
  },
});

export { expect };
