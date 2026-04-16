import { FullConfig } from '@playwright/test';
import { logger } from '../../logging/config';
import { performanceMonitor } from '../../performance/monitor';
import { WorkerPool } from '../../workers/pool';

async function globalSetup(config: FullConfig) {
  logger.info('Starting E2E test setup');
  performanceMonitor.startMeasurement('e2e-setup');

  try {
    // Initialize worker pool
    const workerPool = WorkerPool.getInstance({
      minWorkers: 2,
      maxWorkers: 4,
      idleTimeout: 30000,
    });

    // Wait for workers to be ready
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Verify worker pool health
    const health = workerPool.getHealth();
    const metrics = workerPool.getMetrics();

    logger.info('Worker pool initialized', {
      workers: metrics.totalWorkers,
      health: Array.from(health.values()).map(h => h.status),
    });

    // Set up test data
    global.__TEST_DATA__ = {
      workerPool,
      baseURL: `http://localhost:${config.webServer?.port || 3000}`,
      startTime: Date.now(),
    };

    logger.info('E2E test setup complete');
  } catch (error) {
    logger.error('E2E test setup failed', error);
    throw error;
  } finally {
    performanceMonitor.endMeasurement('e2e-setup');
  }
}

export default globalSetup;
