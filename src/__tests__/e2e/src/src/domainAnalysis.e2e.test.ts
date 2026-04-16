import { test, expect } from '@playwright/test';

test.describe('Domain Analysis E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/analysis/domain');
  });

  test('performs complete domain analysis workflow', async ({ page }) => {
    // Upload domain data
    await page.setInputFiles('input[type="file"]', [
      'test-data/domains.json',
      'test-data/relationships.json'
    ]);
    await page.click('button:text("Analyze")');

    // Wait for analysis to complete
    await expect(page.locator('.analysis-results')).toBeVisible();

    // Check pattern detection results
    const patterns = page.locator('.pattern-list .pattern-item');
    const patternCount = await patterns.count();
    expect(patternCount).toBeGreaterThan(0);
    await expect(patterns.first()).toContainText('Layered Architecture');

    // Check relationship analysis
    const clusters = page.locator('.cluster-list .cluster-item');
    const clusterCount = await clusters.count();
    expect(clusterCount).toBeGreaterThan(0);
    await expect(clusters.first()).toContainText('Core Domain');

    // Check stability metrics
    const metrics = page.locator('.metrics-panel');
    await expect(metrics).toContainText('System Stability');
    await expect(metrics).toContainText('Risk Score');

    // Verify visualizations
    await expect(page.locator('.domain-map')).toBeVisible();
    await expect(page.locator('.metrics-chart')).toBeVisible();
    await expect(page.locator('.relationship-graph')).toBeVisible();

    // Test domain selection and details
    await page.click('.domain-list .domain-item:first-child');
    const details = page.locator('.domain-details');
    await expect(details).toBeVisible();
    await expect(details).toContainText('Stability Score');
  });

  test('handles analysis errors gracefully', async ({ page }) => {
    // Upload invalid data
    await page.setInputFiles('input[type="file"]', [
      'test-data/invalid-domains.json'
    ]);
    await page.click('button:text("Analyze")');

    // Check error handling
    const errorMessage = page.locator('.error-message');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Invalid domain data');

    // Verify recovery options
    const retryButton = page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();
    await expect(retryButton).toBeEnabled();
  });

  test('provides real-time analysis feedback', async ({ page }) => {
    await page.setInputFiles('input[type="file"]', [
      'test-data/domains.json'
    ]);
    await page.click('button:text("Analyze")');

    // Check progress indicators
    const progress = page.locator('.analysis-progress');
    await expect(progress).toBeVisible();
    await expect(progress).toContainText('Analyzing patterns');

    // Verify incremental updates
    const results = page.locator('.analysis-results');
    await expect(results).toBeVisible();
    await expect(results.getByText(/\d+/)).toBeVisible();
  });

  test('supports interactive visualizations', async ({ page }) => {
    await page.setInputFiles('input[type="file"]', [
      'test-data/domains.json',
      'test-data/relationships.json'
    ]);
    await page.click('button:text("Analyze")');

    // Test domain map interactions
    const domainMap = page.locator('.domain-map');
    await domainMap.click({ position: { x: 100, y: 100 } });
    await expect(page.locator('.node-tooltip')).toBeVisible();

    // Test relationship graph interactions
    const relationshipGraph = page.locator('.relationship-graph');
    await relationshipGraph.locator('.node').first().hover();
    await expect(page.locator('.edge-tooltip')).toBeVisible();

    // Test metrics chart interactions
    const metricsChart = page.locator('.metrics-chart');
    await metricsChart.locator('.bar').first().hover();
    await expect(page.locator('.metric-tooltip')).toBeVisible();
  });
}); 