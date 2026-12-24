import { Locator, Page } from '@playwright/test';
import { LandingBasePage } from './LandingBasePage';
import { AR } from '../../data/landing';

export class NotFoundPage extends LandingBasePage {
  path = '/this-page-does-not-exist-at';
  readonly backHome: Locator;

  constructor(page: Page) {
    super(page);
    this.backHome = page.getByRole('button', { name: AR.notFound.back });
  }

  /** Opens an unknown route and returns the HTTP status of the document. */
  async gotoUnknown(path = this.path): Promise<number | undefined> {
    this.path = path;
    const res = await this.page.goto(path, { waitUntil: 'networkidle' });
    await this.waitForHydration();
    return res?.status();
  }
}
