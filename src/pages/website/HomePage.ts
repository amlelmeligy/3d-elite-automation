import { Locator, Page } from '@playwright/test';
import { WebsitePage } from './WebsitePage';

export class HomePage extends WebsitePage {
  readonly greeting: Locator;
  readonly newMeasurement: Locator;
  readonly startMeasurementCta: Locator;
  readonly smartMethodLink: Locator;
  readonly manualMethodLink: Locator;
  readonly recentSessions: Locator;
  readonly recentClients: Locator;

  constructor(page: Page) {
    super(page);
    this.greeting = page.getByRole('heading', { level: 1, name: /^مرحبًا،/ });
    this.newMeasurement = page.getByRole('region', { name: 'قياس جديد' });
    this.startMeasurementCta = this.newMeasurement.getByRole('link', { name: 'ابدأ قياسًا جديدًا' });
    this.smartMethodLink = this.newMeasurement.getByRole('link', { name: /^قياس ذكي بالتصوير/ });
    this.manualMethodLink = this.newMeasurement.getByRole('link', { name: /^قياس يدوي بالشريط/ });
    this.recentSessions = page.getByRole('region', { name: 'آخر الجلسات' });
    this.recentClients = page.getByRole('region', { name: 'العملاء الجدد' });
  }

  async goto() {
    await this.open('/dashboard');
  }

  /** A status card of the "ملخص اليوم" sidebar ("قيد التحليل" / "جاهزة للمراجعة" / "معتمدة"). */
  summaryCardLink(status: 'processing' | 'ready_for_review' | 'approved'): Locator {
    return this.todaySummary.locator(`a[href="/dashboard/sessions?status=${status}"]`);
  }
}
