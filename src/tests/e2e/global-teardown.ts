import { FullConfig } from '@playwright/test';
import { logger } from '../../logging/config';
import { performanceMonitor } from '../../performance/monitor';

async function globalTeardown(config: FullConfig) {
  logger.info('Starting E2E test teardown');
  performanceMonitor.startMeasurement('e2e-teardown');

  try {
    // Get test data
    const testData = global.__TEST_DATA__;
    if (!testData) {
      logger.warn('No test data found during teardown');
      return;
    }

    // Calculate test duration
    const duration = Date.now() - testData.startTime;
    logger.info('E2E test duration', { duration });

    // Get final metrics
    const metrics = testData.workerPool.getMetrics();
    logger.info('Final worker pool metrics', metrics);

    // Shutdown worker pool
    await testData.workerPool.shutdown();
    logger.info('Worker pool shutdown complete');

    // Generate performance report
    const report = {
      duration,
      metrics,
      performanceMetrics: performanceMonitor.getMetrics(),
    };

    // Log performance report
    logger.info('E2E test performance report', report);

    // Clean up test data
    delete global.__TEST_DATA__;
  } catch (error) {
    logger.error('E2E test teardown failed', error);
    throw error;
  } finally {
    performanceMonitor.endMeasurement('e2e-teardown');
  }
}

export default globalTeardown;
