import { BeliefNode, BeliefRelation } from '../../types/belief';
import { ContextAwarePatternMatcher } from '../core/analysis/PatternRecognitionModel';
import { FuzzyMatcher } from '../../utils/analysis/FuzzyMatcher';
import { HistoricalPatternTracker } from '../core/analysis/HistoricalPatternTracker';
import { generateTestData } from '../utils/TestDataGenerator';
import { measurePerformance, PerformanceMetrics } from '../utils/PerformanceMeasurement';

describe('Performance Integration Tests', () => {
  let patternMatcher: ContextAwarePatternMatcher;
  let fuzzyMatcher: FuzzyMatcher;
  let historicalTracker: HistoricalPatternTracker;
  
  const testSizes = [100, 1000, 10000];
  const performanceThresholds = {
    patternDetection: 1000, // 1 second
    fuzzyMatching: 500,     // 500ms
    historicalTracking: 200  // 200ms
  };

  beforeEach(() => {
    patternMatcher = new ContextAwarePatternMatcher();
    fuzzyMatcher = new FuzzyMatcher();
    historicalTracker = new HistoricalPatternTracker();
  });

  describe('Pattern Detection Performance', () => {
    testSizes.forEach(size => {
      it(`should handle ${size} beliefs within performance threshold`, async () => {
        const { beliefs, relations } = generateTestData(size);
        
        const metrics = await measurePerformance(async () => {
          await patternMatcher.detectPatterns(
            beliefs,
            relations,
            { domain: 'test', timeframe: 'present' }
          );
        });

        expect(metrics.executionTime).toBeLessThan(performanceThresholds.patternDetection);
        expect(metrics.memoryUsage.heapUsed).toBeLessThan(size * 1000); // 1KB per belief
        expect(metrics.cpuUsage).toBeLessThan(80); // 80% CPU threshold
      });
    });
  });

  describe('Concurrent Operations Performance', () => {
    it('should handle multiple concurrent analysis operations', async () => {
      const { beliefs, relations } = generateTestData(1000);
      const operations = Array(5).fill(null).map(async () => {
        const metrics = await measurePerformance(async () => {
          await Promise.all([
            patternMatcher.detectPatterns(beliefs, relations, {}),
            fuzzyMatcher.findSimilarBeliefs(beliefs[0], beliefs, relations),
            historicalTracker.trackPattern('test', beliefs, relations, Date.now())
          ]);
        });

        expect(metrics.executionTime).toBeLessThan(2000); // 2 seconds
        expect(metrics.concurrentOperations).toBeGreaterThan(0);
      });

      await Promise.all(operations);
    });
  });

  describe('Memory Management', () => {
    it('should maintain stable memory usage during extended operations', async () => {
      const { beliefs, relations } = generateTestData(5000);
      const iterations = 10;
      const memorySnapshots: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const metrics = await measurePerformance(async () => {
          await patternMatcher.detectPatterns(beliefs, relations, {});
          await fuzzyMatcher.findSimilarBeliefs(beliefs[0], beliefs, relations);
        });

        memorySnapshots.push(metrics.memoryUsage.heapUsed);
        
        // Allow GC to run
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Check memory stability
      const memoryVariance = calculateVariance(memorySnapshots);
      expect(memoryVariance).toBeLessThan(1e7); // 10MB variance threshold
    });
  });

  describe('Resource Utilization', () => {
    it('should efficiently utilize system resources', async () => {
      const { beliefs, relations } = generateTestData(2000);
      
      const metrics = await measurePerformance(async () => {
        await Promise.all([
          patternMatcher.detectPatterns(beliefs, relations, {}),
          fuzzyMatcher.findSimilarBeliefs(beliefs[0], beliefs, relations),
          historicalTracker.trackPattern('test', beliefs, relations, Date.now())
        ]);
      });

      expect(metrics.cpuUsage).toBeLessThan(90); // 90% CPU threshold
      expect(metrics.memoryUsage.heapUsed).toBeLessThan(2e8); // 200MB threshold
      expect(metrics.eventLoopLag).toBeLessThan(50); // 50ms threshold
    });
  });

  describe('Data Processing Throughput', () => {
    it('should maintain consistent throughput under load', async () => {
      const batchSizes = [100, 500, 1000];
      const throughputs: number[] = [];

      for (const size of batchSizes) {
        const { beliefs, relations } = generateTestData(size);
        
        const metrics = await measurePerformance(async () => {
          await patternMatcher.detectPatterns(beliefs, relations, {});
        });

        const throughput = size / (metrics.executionTime / 1000); // items per second
        throughputs.push(throughput);
      }

      // Verify throughput consistency
      const throughputVariance = calculateVariance(throughputs);
      expect(throughputVariance).toBeLessThan(1000); // Max variance in items/second
    });
  });
});

function calculateVariance(numbers: number[]): number {
  const mean = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
  const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
  return squaredDiffs.reduce((sum, sq) => sum + sq, 0) / numbers.length;
} 