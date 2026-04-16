import { test, expect } from '@playwright/test';

test.describe('LogViewer Performance', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/observability');
  });

  test('meets performance budgets', async ({ page }) => {
    const metrics = await page.evaluate(() => ({
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      lcp: performance.getEntriesByName('largest-contentful-paint')[0]?.startTime,
      fid: performance.getEntriesByName('first-input-delay')[0]?.duration,
      cls: performance.getEntriesByName('cumulative-layout-shift')[0]?.value
    }));

    expect(metrics.fcp).toBeLessThan(1000); // 1s
    expect(metrics.lcp).toBeLessThan(2500); // 2.5s
    expect(metrics.fid).toBeLessThan(100); // 100ms
    expect(metrics.cls).toBeLessThan(0.1); // 0.1
  });

  test('handles memory efficiently', async ({ page }) => {
    const initialMemory = await page.evaluate(() => 
      (performance as any).memory?.usedJSHeapSize
    );

    // Load large dataset
    await page.evaluate(() => {
      const logs = Array.from({ length: 10000 }, (_, i) => ({
        message: `Log ${i}`,
        level: i % 4 === 0 ? 'ERROR' : 'INFO',
        timestamp: Date.now() - i * 1000
      }));
      window.dispatchEvent(new CustomEvent('test:load-logs', { detail: logs }));
    });

    const afterLoadMemory = await page.evaluate(() => 
      (performance as any).memory?.usedJSHeapSize
    );

    // Memory increase should be reasonable
    expect(afterLoadMemory - initialMemory).toBeLessThan(50 * 1024 * 1024); // 50MB

    // Test memory cleanup
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('test:clear-logs'));
    });

    await page.waitForTimeout(1000); // Wait for GC

    const finalMemory = await page.evaluate(() => 
      (performance as any).memory?.usedJSHeapSize
    );

    expect(finalMemory).toBeLessThanOrEqual(initialMemory * 1.1); // Allow 10% overhead
  });

  test('maintains responsive UI during heavy operations', async ({ page }) => {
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

    expect(frameDelay).toBeLessThan(100); // Should not block the main thread for more than 100ms
  });
}); 