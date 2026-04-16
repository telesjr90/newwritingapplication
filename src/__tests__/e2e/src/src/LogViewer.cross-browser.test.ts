import { test, expect, chromium, firefox, webkit } from '@playwright/test';
import type { Browser, BrowserContext, Page } from '@playwright/test';

const browsers = [
  { name: 'Chromium', factory: chromium },
  { name: 'Firefox', factory: firefox },
  { name: 'WebKit', factory: webkit }
];

for (const { name, factory } of browsers) {
  test.describe(`LogViewer in ${name}`, () => {
    let browser: Browser;
    let context: BrowserContext;
    let page: Page;

    test.beforeAll(async () => {
      browser = await factory.launch();
    });

    test.beforeEach(async () => {
      context = await browser.newContext();
      page = await context.newPage();
      await page.goto('/observability');
    });

    test.afterEach(async () => {
      await context.close();
    });

    test.afterAll(async () => {
      await browser.close();
    });

    test('renders consistently across browsers', async () => {
      await expect(page.getByTestId('log-viewer')).toBeVisible();
      await expect(page.getByTestId('line-chart')).toBeVisible();
    });

    test('handles touch events correctly', async () => {
      await context.addInitScript(() => {
        window.ontouchstart = null; // Enable touch events
      });

      await page.touchScreen(100, 100);
      await expect(page.getByTestId('log-entry-details')).toBeVisible();
    });

    test('supports browser-specific features', async () => {
      // Test CSS Grid support
      const hasGridSupport = await page.evaluate(() => 
        CSS.supports('display', 'grid')
      );
      expect(hasGridSupport).toBe(true);

      // Test CSS Custom Properties
      const hasCustomPropertiesSupport = await page.evaluate(() =>
        CSS.supports('(--custom-property: red)')
      );
      expect(hasCustomPropertiesSupport).toBe(true);
    });

    test('handles browser-specific scroll behavior', async () => {
      await page.evaluate(() => {
        const logs = Array.from({ length: 100 }, (_, i) => ({
          message: `Log ${i}`,
          level: 'INFO'
        }));
        window.dispatchEvent(new CustomEvent('test:load-logs', { detail: logs }));
      });

      const beforeScroll = await page.evaluate(() => 
        document.documentElement.scrollTop
      );

      await page.evaluate(() => 
        window.scrollTo({ top: 1000, behavior: 'smooth' })
      );

      await page.waitForTimeout(1000); // Wait for smooth scroll

      const afterScroll = await page.evaluate(() => 
        document.documentElement.scrollTop
      );

      expect(afterScroll).toBeGreaterThan(beforeScroll);
    });
  });
} 