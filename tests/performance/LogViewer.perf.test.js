"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
test_1.test.describe('LogViewer Performance', () => {
    test_1.test.beforeEach(async ({ page }) => {
        await page.goto('/observability');
    });
    (0, test_1.test)('meets performance budgets', async ({ page }) => {
        const metrics = await page.evaluate(() => ({
            fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
            lcp: performance.getEntriesByName('largest-contentful-paint')[0]?.startTime,
            fid: performance.getEntriesByName('first-input-delay')[0]?.duration,
            cls: performance.getEntriesByName('cumulative-layout-shift')[0]?.value
        }));
        (0, test_1.expect)(metrics.fcp).toBeLessThan(1000); // 1s
        (0, test_1.expect)(metrics.lcp).toBeLessThan(2500); // 2.5s
        (0, test_1.expect)(metrics.fid).toBeLessThan(100); // 100ms
        (0, test_1.expect)(metrics.cls).toBeLessThan(0.1); // 0.1
    });
    (0, test_1.test)('handles memory efficiently', async ({ page }) => {
        const initialMemory = await page.evaluate(() => performance.memory?.usedJSHeapSize);
        // Load large dataset
        await page.evaluate(() => {
            const logs = Array.from({ length: 10000 }, (_, i) => ({
                message: `Log ${i}`,
                level: i % 4 === 0 ? 'ERROR' : 'INFO',
                timestamp: Date.now() - i * 1000
            }));
            window.dispatchEvent(new CustomEvent('test:load-logs', { detail: logs }));
        });
        const afterLoadMemory = await page.evaluate(() => performance.memory?.usedJSHeapSize);
        // Memory increase should be reasonable
        (0, test_1.expect)(afterLoadMemory - initialMemory).toBeLessThan(50 * 1024 * 1024); // 50MB
        // Test memory cleanup
        await page.evaluate(() => {
            window.dispatchEvent(new CustomEvent('test:clear-logs'));
        });
        await page.waitForTimeout(1000); // Wait for GC
        const finalMemory = await page.evaluate(() => performance.memory?.usedJSHeapSize);
        (0, test_1.expect)(finalMemory).toBeLessThanOrEqual(initialMemory * 1.1); // Allow 10% overhead
    });
    (0, test_1.test)('maintains responsive UI during heavy operations', async ({ page }) => {
        // Start performance monitoring
        await page.evaluate(() => {
            window.performance.mark('start-heavy-operation');
        });
        // Simulate heavy operation
        await page.evaluate(() => {
            const logs = Array.from({ length: 50000 }, (_, i) => ({
                message: `Log ${i}`,
                level: 'INFO',
                timestamp: Date.now() - i * 1000
            }));
            window.dispatchEvent(new CustomEvent('test:load-logs', { detail: logs }));
        });
        // Measure time to next frame
        const frameDelay = await page.evaluate(() => new Promise(resolve => {
            requestAnimationFrame(() => {
                performance.mark('end-heavy-operation');
                performance.measure('operation-to-frame', 'start-heavy-operation', 'end-heavy-operation');
                resolve(performance.getEntriesByName('operation-to-frame')[0].duration);
            });
        }));
        (0, test_1.expect)(frameDelay).toBeLessThan(100); // Should not block the main thread for more than 100ms
    });
});
