"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const browsers = [
    { name: 'Chromium', factory: test_1.chromium },
    { name: 'Firefox', factory: test_1.firefox },
    { name: 'WebKit', factory: test_1.webkit }
];
for (const { name, factory } of browsers) {
    test_1.test.describe(`LogViewer in ${name}`, () => {
        let browser;
        let context;
        let page;
        test_1.test.beforeAll(async () => {
            browser = await factory.launch();
        });
        test_1.test.beforeEach(async () => {
            context = await browser.newContext();
            page = await context.newPage();
            await page.goto('/observability');
        });
        test_1.test.afterEach(async () => {
            await context.close();
        });
        test_1.test.afterAll(async () => {
            await browser.close();
        });
        (0, test_1.test)('renders consistently across browsers', async () => {
            await (0, test_1.expect)(page.getByTestId('log-viewer')).toBeVisible();
            await (0, test_1.expect)(page.getByTestId('line-chart')).toBeVisible();
        });
        (0, test_1.test)('handles touch events correctly', async () => {
            await context.addInitScript(() => {
                window.ontouchstart = null; // Enable touch events
            });
            await page.touchScreen(100, 100);
            await (0, test_1.expect)(page.getByTestId('log-entry-details')).toBeVisible();
        });
        (0, test_1.test)('supports browser-specific features', async () => {
            // Test CSS Grid support
            const hasGridSupport = await page.evaluate(() => CSS.supports('display', 'grid'));
            (0, test_1.expect)(hasGridSupport).toBe(true);
            // Test CSS Custom Properties
            const hasCustomPropertiesSupport = await page.evaluate(() => CSS.supports('(--custom-property: red)'));
            (0, test_1.expect)(hasCustomPropertiesSupport).toBe(true);
        });
        (0, test_1.test)('handles browser-specific scroll behavior', async () => {
            await page.evaluate(() => {
                const logs = Array.from({ length: 100 }, (_, i) => ({
                    message: `Log ${i}`,
                    level: 'INFO'
                }));
                window.dispatchEvent(new CustomEvent('test:load-logs', { detail: logs }));
            });
            const beforeScroll = await page.evaluate(() => document.documentElement.scrollTop);
            await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'smooth' }));
            await page.waitForTimeout(1000); // Wait for smooth scroll
            const afterScroll = await page.evaluate(() => document.documentElement.scrollTop);
            (0, test_1.expect)(afterScroll).toBeGreaterThan(beforeScroll);
        });
    });
}
