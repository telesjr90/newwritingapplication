import { TestRunner } from '../../TestRunner';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory, FeedbackFactory } from '../../factories/AnalyticsFactory';
import { OutputValidationSuiteGenerator } from '../../validation/OutputValidationSuiteGenerator';
import { OutputValidationRunner } from '../../validation/OutputValidationRunner';

describe('Worker Communication Integration', () => {
  let runner: TestRunner;
  let validationRunner: OutputValidationRunner;

  beforeEach(() => {
    runner = new TestRunner();
    validationRunner = new OutputValidationRunner();
  });

  describe('Data Processing', () => {
    it('should process step data through worker pipeline', async () => {
      // Generate test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 10 });

      // Run load test with worker processing
      const result = await runner.runLoadTests({
        userCount: 5,
        durationInHours: 0.1,
        concurrentUsers: 2,
        stepComplexity: 'moderate',
        includeErrors: true,
        includeLongOperations: true,
      });

      // Validate worker processing results
      expect(result.summary.total).toBeGreaterThan(0);
      expect(result.summary.passed).toBeGreaterThan(0);
      expect(result.performance.averageResponseTime).toBeLessThan(1000);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle concurrent user interactions', async () => {
      // Generate test data
      const interactionFactory = new UserInteractionFactory();
      const interactions = interactionFactory.createMany({ count: 20 });

      // Run concurrent interactions
      const promises = interactions.map(interaction =>
        runner.processUserInteraction(interaction)
      );

      const results = await Promise.all(promises);

      // Validate concurrent processing
      expect(results).toHaveLength(20);
      expect(results.every(r => r.success)).toBe(true);
      expect(results.every(r => r.processingTime)).toBeLessThan(500);
    });

    it('should recover from worker failures', async () => {
      // Generate test data with intentional errors
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({
        count: 5,
        config: { includeErrors: true },
      });

      // Process data with error recovery
      const results = await runner.processWithRecovery(steps);

      // Validate error recovery
      expect(results.recovered).toBeGreaterThan(0);
      expect(results.failed).toBe(0);
      expect(results.retries).toBeGreaterThan(0);
    });
  });

  describe('State Synchronization', () => {
    it('should maintain state consistency across workers', async () => {
      // Generate test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });

      // Run state synchronization test
      const result = await runner.testStateSynchronization(steps);

      // Validate state consistency
      expect(result.stateConsistent).toBe(true);
      expect(result.syncErrors).toHaveLength(0);
      expect(result.stateVersions).toHaveLength(1);
    });

    it('should handle concurrent state updates', async () => {
      // Generate concurrent updates
      const updates = Array.from({ length: 10 }, (_, i) => ({
        id: `step-${i}`,
        progress: Math.random() * 100,
        timestamp: Date.now(),
      }));

      // Process concurrent updates
      const result = await runner.processConcurrentUpdates(updates);

      // Validate update consistency
      expect(result.conflicts).toBe(0);
      expect(result.successfulUpdates).toBe(updates.length);
      expect(result.finalState).toBeDefined();
    });
  });

  describe('Real-time Updates', () => {
    it('should propagate updates to all workers', async () => {
      // Generate test updates
      const updates = Array.from({ length: 5 }, (_, i) => ({
        type: 'progress',
        stepId: `step-${i}`,
        value: Math.random() * 100,
      }));

      // Test update propagation
      const result = await runner.testUpdatePropagation(updates);

      // Validate propagation
      expect(result.propagationSuccess).toBe(true);
      expect(result.workerStates).toHaveLength(result.totalWorkers);
      expect(result.propagationTime).toBeLessThan(1000);
    });

    it('should maintain update order', async () => {
      // Generate ordered updates
      const updates = Array.from({ length: 10 }, (_, i) => ({
        id: `update-${i}`,
        sequence: i,
        timestamp: Date.now() + i,
      }));

      // Test update ordering
      const result = await runner.testUpdateOrdering(updates);

      // Validate order preservation
      expect(result.orderMaintained).toBe(true);
      expect(result.processedSequence).toEqual(updates.map(u => u.sequence));
    });
  });

  describe('Performance Benchmarks', () => {
    it('should meet performance requirements under load', async () => {
      // Generate load test data
      const stepFactory = new StepFactory();
      const interactionFactory = new UserInteractionFactory();
      const feedbackFactory = new FeedbackFactory();

      const testData = {
        steps: stepFactory.createMany({ count: 50 }),
        interactions: interactionFactory.createMany({ count: 100 }),
        feedback: feedbackFactory.createMany({ count: 25 }),
      };

      // Run performance benchmark
      const result = await runner.runPerformanceBenchmark(testData);

      // Validate performance metrics
      expect(result.averageResponseTime).toBeLessThan(200);
      expect(result.maxResponseTime).toBeLessThan(1000);
      expect(result.throughput).toBeGreaterThan(50);
      expect(result.errorRate).toBeLessThan(0.01);
    });

    it('should scale horizontally with worker count', async () => {
      // Test scaling behavior
      const scalingResult = await runner.testWorkerScaling({
        initialWorkers: 2,
        maxWorkers: 8,
        loadSteps: 4,
      });

      // Validate scaling metrics
      expect(scalingResult.scalingEfficiency).toBeGreaterThan(0.8);
      expect(scalingResult.optimalWorkerCount).toBeGreaterThan(2);
      expect(scalingResult.bottlenecks).toHaveLength(0);
    });
  });
}); 