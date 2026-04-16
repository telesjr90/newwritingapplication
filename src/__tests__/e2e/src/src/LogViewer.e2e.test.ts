import { test, expect } from '@playwright/test';

test.describe('LogViewer E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/observability');
  });

  test('complete log viewing workflow', async ({ page }) => {
    // Check initial load
    await expect(page.getByTestId('log-viewer')).toBeVisible();
    
    // Filter logs
    await page.selectOption('select[name="level"]', 'ERROR');
    await expect(page.getByText('ERROR')).toHaveCount(1);
    
    // Search logs
    await page.fill('[placeholder="Search logs..."]', 'test error');
    await expect(page.getByText('test error')).toBeVisible();
    
    // Export logs
    await page.click('text=JSON');
    const download = await page.waitForEvent('download');
    expect(download.suggestedFilename()).toBe('logs-export.json');
    
    // View trend chart
    await expect(page.getByTestId('line-chart')).toBeVisible();
    
    // Change time range
    await page.selectOption('select[name="timeRange"]', '24h');
    await expect(page.getByTestId('line-chart')).toHaveAttribute('data-time-range', '24h');
  });

  test('handles error states', async ({ page }) => {
    // Simulate network error
    await page.route('**/api/logs', route => route.abort());
    await page.reload();
    await expect(page.getByText('Error loading logs')).toBeVisible();
  });

  test('handles large datasets', async ({ page }) => {
    // Generate large dataset
    await page.evaluate(() => {
      window.localStorage.setItem('test-mode', 'large-dataset');
    });
    await page.reload();
    
    // Verify performance
    const startTime = await page.evaluate(() => performance.now());
    await page.selectOption('select[name="level"]', 'ERROR');
    const endTime = await page.evaluate(() => performance.now());
    
    expect(endTime - startTime).toBeLessThan(1000);
  });
}); 