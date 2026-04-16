"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const perf_hooks_1 = require("perf_hooks");
test_1.test.describe('Domain Analysis Performance', () => {
    test_1.test.beforeEach(async ({ page }) => {
        await page.goto('/analysis/domain');
    });
    (0, test_1.test)('handles large domain sets efficiently', async ({ page }) => {
        // Load large dataset
        const startLoad = perf_hooks_1.performance.now();
        await page.setInputFiles('input[type="file"]', [
            'test-data/large-domains.json',
            'test-data/large-relationships.json'
        ]);
        const loadTime = perf_hooks_1.performance.now() - startLoad;
        (0, test_1.expect)(loadTime).toBeLessThan(1000); // Load time under 1s
        // Measure analysis time
        const startAnalysis = perf_hooks_1.performance.now();
        await page.click('button:text("Analyze")');
        await page.waitForSelector('.analysis-results');
        const analysisTime = perf_hooks_1.performance.now() - startAnalysis;
        (0, test_1.expect)(analysisTime).toBeLessThan(3000); // Analysis under 3s
        // Check rendering performance
        const startRender = perf_hooks_1.performance.now();
        await page.locator('.domain-map').isVisible();
        await page.locator('.metrics-chart').isVisible();
        const renderTime = perf_hooks_1.performance.now() - startRender;
        (0, test_1.expect)(renderTime).toBeLessThan(500); // Render under 500ms
    });
    (0, test_1.test)('maintains responsiveness during analysis', async ({ page }) => {
        await page.setInputFiles('input[type="file"]', [
            'test-data/large-domains.json'
        ]);
        await page.click('button:text("Analyze")');
        // UI should remain responsive during analysis
        const button = page.getByRole('button', { name: 'Cancel' });
        const startClick = perf_hooks_1.performance.now();
        await button.click();
        const clickTime = perf_hooks_1.performance.now() - startClick;
        (0, test_1.expect)(clickTime).toBeLessThan(100); // Click response under 100ms
        // Check scroll performance
        const container = page.locator('.domain-list');
        const startScroll = perf_hooks_1.performance.now();
        await container.evaluate(element => {
            element.scrollTop = element.scrollHeight;
        });
        const scrollTime = perf_hooks_1.performance.now() - startScroll;
        (0, test_1.expect)(scrollTime).toBeLessThan(16); // Scroll under 16ms (60fps)
    });
    (0, test_1.test)('handles concurrent operations efficiently', async ({ page }) => {
        // Setup performance observer
        const marks = [];
        await page.evaluate(() => {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                window.performanceMarks = entries;
            });
            observer.observe({ entryTypes: ['mark'] });
        });
        // Perform concurrent operations
        await Promise.all([
            page.setInputFiles('input[type="file"]', ['test-data/domains-1.json']),
            page.setInputFiles('input[type="file"]', ['test-data/domains-2.json']),
            page.setInputFiles('input[type="file"]', ['test-data/domains-3.json'])
        ]);
        // Get performance marks
        const performanceMarks = await page.evaluate(() => {
            return window.performanceMarks;
        });
        // Verify concurrent processing
        (0, test_1.expect)(performanceMarks.length).toBeGreaterThan(0);
        const processingTimes = performanceMarks.map((mark) => mark.duration);
        const maxProcessingTime = Math.max(...processingTimes);
        (0, test_1.expect)(maxProcessingTime).toBeLessThan(1000); // Each operation under 1s
    });
    (0, test_1.test)('memory usage remains stable', async ({ page }) => {
        // Monitor memory usage
        const getMemoryUsage = async () => {
            return await page.evaluate(() => {
                return perf_hooks_1.performance.memory?.usedJSHeapSize || 0;
            });
        };
        const initialMemory = await getMemoryUsage();
        // Perform multiple analysis operations
        for (let i = 0; i < 5; i++) {
            await page.setInputFiles('input[type="file"]', ['test-data/domains.json']);
            await page.click('button:text("Analyze")');
            await page.waitForSelector('.analysis-results');
            await page.click('button:text("Clear")');
        }
        const finalMemory = await getMemoryUsage();
        const memoryIncrease = finalMemory - initialMemory;
        (0, test_1.expect)(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // Less than 50MB increase
    });
});
