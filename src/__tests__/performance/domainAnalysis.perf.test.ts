import { test, expect } from '@playwright/test';
import { performance } from 'perf_hooks';

// Update the type definition for performance marks
interface PerformanceMarkWithDuration extends PerformanceMark {
  duration: number;
}

test.describe('Domain Analysis Performance', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/analysis/domain');
  });

  test('handles large domain sets efficiently', async ({ page }) => {
    // Load large dataset
    const startLoad = performance.now();
    await page.setInputFiles('input[type="file"]', [
      'test-data/large-domains.json',
      'test-data/large-relationships.json'
    ]);
    const loadTime = performance.now() - startLoad;
    expect(loadTime).toBeLessThan(1000); // Load time under 1s

    // Measure analysis time
    const startAnalysis = performance.now();
    await page.click('button:text("Analyze")');
    await page.waitForSelector('.analysis-results');
    const analysisTime = performance.now() - startAnalysis;
    expect(analysisTime).toBeLessThan(3000); // Analysis under 3s

    // Check rendering performance
    const startRender = performance.now();
    await page.locator('.domain-map').isVisible();
    await page.locator('.metrics-chart').isVisible();
    const renderTime = performance.now() - startRender;
    expect(renderTime).toBeLessThan(500); // Render under 500ms
  });

  test('maintains responsiveness during analysis', async ({ page }) => {
    await page.setInputFiles('input[type="file"]', [
      'test-data/large-domains.json'
    ]);
    await page.click('button:text("Analyze")');

    // UI should remain responsive during analysis
    const button = page.getByRole('button', { name: 'Cancel' });
    const startClick = performance.now();
    await button.click();
    const clickTime = performance.now() - startClick;
    expect(clickTime).toBeLessThan(100); // Click response under 100ms

    // Check scroll performance
    const container = page.locator('.domain-list');
    const startScroll = performance.now();
    await container.evaluate(element => {
      element.scrollTop = element.scrollHeight;
    });
    const scrollTime = performance.now() - startScroll;
    expect(scrollTime).toBeLessThan(16); // Scroll under 16ms (60fps)
  });

  test('handles concurrent operations efficiently', async ({ page }) => {
    // Setup performance observer
    const marks: PerformanceMark[] = [];
    await page.evaluate(() => {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        (window as any).performanceMarks = entries;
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
      return (window as any).performanceMarks;
    });

    // Verify concurrent processing
    expect(performanceMarks.length).toBeGreaterThan(0);
    const processingTimes = performanceMarks.map((mark: PerformanceMarkWithDuration) => mark.duration);
    const maxProcessingTime = Math.max(...processingTimes);
    expect(maxProcessingTime).toBeLessThan(1000); // Each operation under 1s
  });

  test('memory usage remains stable', async ({ page }) => {
    // Monitor memory usage
    const getMemoryUsage = async () => {
      return await page.evaluate(() => {
        return (performance as any).memory?.usedJSHeapSize || 0;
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
    expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // Less than 50MB increase
  });
}); 