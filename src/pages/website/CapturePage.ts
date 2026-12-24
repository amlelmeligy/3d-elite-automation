import { Locator, Page } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

/** Smart measurement – "قبل التصوير" checklist and the camera dialog (/dashboard/measurements/capture). */
export class CapturePage extends WebsitePage {
  static readonly CONDITIONS = ['ملابس ضيقة بدل الثوب', 'بدون غترة أو شماغ', 'إضاءة جيدة', 'خلفية واضحة خلف العميل'] as const;
  readonly startCapture: Locator;
  readonly formAlert: Locator;
  readonly camera: Locator;
  readonly cameraError: Locator;

  constructor(page: Page) {
    super(page);
    this.startCapture = page.getByRole('button', { name: 'ابدأ التصوير' });
    this.formAlert = page.getByRole('main').getByRole('alert');
    this.camera = page.getByRole('dialog', { name: 'التصوير' });
    this.cameraError = page.getByRole('dialog', { name: 'تعذّر تشغيل الكاميرا' });
  }

  condition(name: string): Locator {
    return this.page.getByRole('checkbox', { name });
  }

  async checkAllConditions() {
    for (const c of CapturePage.CONDITIONS) await this.condition(c).click({ force: true }); // custom checkbox covered by its label
  }
}
