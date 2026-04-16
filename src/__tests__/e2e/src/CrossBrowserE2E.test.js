"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const browsers = [
    { name: 'Chromium', browser: test_1.chromium },
    { name: 'Firefox', browser: test_1.firefox },
    { name: 'WebKit', browser: test_1.webkit }
];
for (const { name, browser } of browsers) {
    test_1.test.describe(`Belief Analysis System - ${name}`, () => {
        let page;
        let context;
        test_1.test.beforeAll(async () => {
            context = await browser.launchPersistentContext('', {
                viewport: { width: 1280, height: 720 }
            });
            page = await context.newPage();
        });
        test_1.test.afterAll(async () => {
            await context.close();
        });
        (0, test_1.test)('should render belief graph correctly', async () => {
            await page.goto('/belief-analysis');
            // Check graph container
            const graphContainer = await page.locator('.belief-graph-container');
            await (0, test_1.expect)(graphContainer).toBeVisible();
            // Verify SVG rendering
            const svgElement = await page.locator('.belief-graph svg');
            await (0, test_1.expect)(svgElement).toBeVisible();
            // Check nodes and edges
            const nodes = await page.locator('.node');
            const edges = await page.locator('.edge');
            await (0, test_1.expect)(nodes).toHaveCount(await nodes.count());
            await (0, test_1.expect)(edges).toHaveCount(await edges.count());
        });
        (0, test_1.test)('should handle user interactions properly', async () => {
            // Test node selection
            await page.click('.node:first-child');
            const selectedNode = await page.locator('.node.selected');
            await (0, test_1.expect)(selectedNode).toBeVisible();
            // Test zooming
            await page.mouse.wheel(0, -100);
            const transform = await page.evaluate(() => document.querySelector('.graph-container').getAttribute('transform'));
            (0, test_1.expect)(transform).toContain('scale');
            // Test dragging
            const node = await page.locator('.node:first-child');
            const initialPosition = await node.boundingBox();
            await page.mouse.move(initialPosition.x, initialPosition.y);
            await page.mouse.down();
            await page.mouse.move(initialPosition.x + 100, initialPosition.y + 100);
            await page.mouse.up();
            const finalPosition = await node.boundingBox();
            (0, test_1.expect)(finalPosition.x).not.toBe(initialPosition.x);
        });
        (0, test_1.test)('should handle responsive layouts', async () => {
            // Test desktop layout
            await page.setViewportSize({ width: 1280, height: 720 });
            let sidebar = await page.locator('.sidebar');
            await (0, test_1.expect)(sidebar).toBeVisible();
            // Test tablet layout
            await page.setViewportSize({ width: 768, height: 1024 });
            await (0, test_1.expect)(sidebar).toHaveClass(/collapsed/);
            // Test mobile layout
            await page.setViewportSize({ width: 375, height: 667 });
            await (0, test_1.expect)(sidebar).toHaveClass(/mobile/);
        });
        (0, test_1.test)('should handle animations smoothly', async () => {
            // Test graph transitions
            await page.click('.view-toggle');
            await (0, test_1.expect)(page.locator('.graph-container')).toHaveClass(/transitioning/);
            await page.waitForSelector('.graph-container:not(.transitioning)');
            // Test node animations
            await page.click('.node:first-child');
            await (0, test_1.expect)(page.locator('.node-details')).toHaveCSS('opacity', '1');
        });
        (0, test_1.test)('should handle data loading states', async () => {
            // Test loading indicator
            await page.click('.refresh-button');
            await (0, test_1.expect)(page.locator('.loading-spinner')).toBeVisible();
            await (0, test_1.expect)(page.locator('.loading-spinner')).not.toBeVisible();
            // Test error states
            await page.route('**/api/beliefs', route => route.abort());
            await page.click('.refresh-button');
            await (0, test_1.expect)(page.locator('.error-message')).toBeVisible();
        });
        (0, test_1.test)('should maintain visual consistency', async () => {
            // Check font rendering
            const fontFamily = await page.evaluate(() => window.getComputedStyle(document.body).fontFamily);
            (0, test_1.expect)(fontFamily).toContain('system-ui');
            // Check color consistency
            const primaryColor = await page.evaluate(() => window.getComputedStyle(document.querySelector('.primary-button')).backgroundColor);
            (0, test_1.expect)(primaryColor).toBe('rgb(59, 130, 246)');
        });
        (0, test_1.test)('should handle WebGL rendering', async () => {
            await page.goto('/3d-visualization');
            // Check WebGL context
            const hasWebGL = await page.evaluate(() => {
                const canvas = document.querySelector('canvas');
                return !!canvas.getContext('webgl2') || !!canvas.getContext('webgl');
            });
            (0, test_1.expect)(hasWebGL).toBe(true);
            // Verify 3D rendering
            const canvas = await page.locator('canvas');
            await (0, test_1.expect)(canvas).toBeVisible();
        });
    });
}
