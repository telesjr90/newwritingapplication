"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
test_1.test.describe('Domain Analysis E2E', () => {
    test_1.test.beforeEach(async ({ page }) => {
        await page.goto('/analysis/domain');
    });
    (0, test_1.test)('performs complete domain analysis workflow', async ({ page }) => {
        // Upload domain data
        await page.setInputFiles('input[type="file"]', [
            'test-data/domains.json',
            'test-data/relationships.json'
        ]);
        await page.click('button:text("Analyze")');
        // Wait for analysis to complete
        await (0, test_1.expect)(page.locator('.analysis-results')).toBeVisible();
        // Check pattern detection results
        const patterns = page.locator('.pattern-list .pattern-item');
        const patternCount = await patterns.count();
        (0, test_1.expect)(patternCount).toBeGreaterThan(0);
        await (0, test_1.expect)(patterns.first()).toContainText('Layered Architecture');
        // Check relationship analysis
        const clusters = page.locator('.cluster-list .cluster-item');
        const clusterCount = await clusters.count();
        (0, test_1.expect)(clusterCount).toBeGreaterThan(0);
        await (0, test_1.expect)(clusters.first()).toContainText('Core Domain');
        // Check stability metrics
        const metrics = page.locator('.metrics-panel');
        await (0, test_1.expect)(metrics).toContainText('System Stability');
        await (0, test_1.expect)(metrics).toContainText('Risk Score');
        // Verify visualizations
        await (0, test_1.expect)(page.locator('.domain-map')).toBeVisible();
        await (0, test_1.expect)(page.locator('.metrics-chart')).toBeVisible();
        await (0, test_1.expect)(page.locator('.relationship-graph')).toBeVisible();
        // Test domain selection and details
        await page.click('.domain-list .domain-item:first-child');
        const details = page.locator('.domain-details');
        await (0, test_1.expect)(details).toBeVisible();
        await (0, test_1.expect)(details).toContainText('Stability Score');
    });
    (0, test_1.test)('handles analysis errors gracefully', async ({ page }) => {
        // Upload invalid data
        await page.setInputFiles('input[type="file"]', [
            'test-data/invalid-domains.json'
        ]);
        await page.click('button:text("Analyze")');
        // Check error handling
        const errorMessage = page.locator('.error-message');
        await (0, test_1.expect)(errorMessage).toBeVisible();
        await (0, test_1.expect)(errorMessage).toContainText('Invalid domain data');
        // Verify recovery options
        const retryButton = page.getByRole('button', { name: 'Retry' });
        await (0, test_1.expect)(retryButton).toBeVisible();
        await (0, test_1.expect)(retryButton).toBeEnabled();
    });
    (0, test_1.test)('provides real-time analysis feedback', async ({ page }) => {
        await page.setInputFiles('input[type="file"]', [
            'test-data/domains.json'
        ]);
        await page.click('button:text("Analyze")');
        // Check progress indicators
        const progress = page.locator('.analysis-progress');
        await (0, test_1.expect)(progress).toBeVisible();
        await (0, test_1.expect)(progress).toContainText('Analyzing patterns');
        // Verify incremental updates
        const results = page.locator('.analysis-results');
        await (0, test_1.expect)(results).toBeVisible();
        await (0, test_1.expect)(results.getByText(/\d+/)).toBeVisible();
    });
    (0, test_1.test)('supports interactive visualizations', async ({ page }) => {
        await page.setInputFiles('input[type="file"]', [
            'test-data/domains.json',
            'test-data/relationships.json'
        ]);
        await page.click('button:text("Analyze")');
        // Test domain map interactions
        const domainMap = page.locator('.domain-map');
        await domainMap.click({ position: { x: 100, y: 100 } });
        await (0, test_1.expect)(page.locator('.node-tooltip')).toBeVisible();
        // Test relationship graph interactions
        const relationshipGraph = page.locator('.relationship-graph');
        await relationshipGraph.locator('.node').first().hover();
        await (0, test_1.expect)(page.locator('.edge-tooltip')).toBeVisible();
        // Test metrics chart interactions
        const metricsChart = page.locator('.metrics-chart');
        await metricsChart.locator('.bar').first().hover();
        await (0, test_1.expect)(page.locator('.metric-tooltip')).toBeVisible();
    });
});
