"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
test_1.test.describe('LogViewer E2E', () => {
    test_1.test.beforeEach(async ({ page }) => {
        await page.goto('/observability');
    });
    (0, test_1.test)('complete log viewing workflow', async ({ page }) => {
        // Check initial load
        await (0, test_1.expect)(page.getByTestId('log-viewer')).toBeVisible();
        // Filter logs
        await page.selectOption('select[name="level"]', 'ERROR');
        await (0, test_1.expect)(page.getByText('ERROR')).toHaveCount(1);
        // Search logs
        await page.fill('[placeholder="Search logs..."]', 'test error');
        await (0, test_1.expect)(page.getByText('test error')).toBeVisible();
        // Export logs
        await page.click('text=JSON');
        const download = await page.waitForEvent('download');
        (0, test_1.expect)(download.suggestedFilename()).toBe('logs-export.json');
        // View trend chart
        await (0, test_1.expect)(page.getByTestId('line-chart')).toBeVisible();
        // Change time range
        await page.selectOption('select[name="timeRange"]', '24h');
        await (0, test_1.expect)(page.getByTestId('line-chart')).toHaveAttribute('data-time-range', '24h');
    });
    (0, test_1.test)('handles error states', async ({ page }) => {
        // Simulate network error
        await page.route('**/api/logs', route => route.abort());
        await page.reload();
        await (0, test_1.expect)(page.getByText('Error loading logs')).toBeVisible();
    });
    (0, test_1.test)('handles large datasets', async ({ page }) => {
        // Generate large dataset
        await page.evaluate(() => {
            window.localStorage.setItem('test-mode', 'large-dataset');
        });
        await page.reload();
        // Verify performance
        const startTime = await page.evaluate(() => performance.now());
        await page.selectOption('select[name="level"]', 'ERROR');
        const endTime = await page.evaluate(() => performance.now());
        (0, test_1.expect)(endTime - startTime).toBeLessThan(1000);
    });
});
