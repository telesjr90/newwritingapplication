import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BeliefAnalysisSystem, BeliefAnalysisConfig } from '../../components/BeliefAnalysisSystem';
import { PerformanceMonitor } from '../core/performance/PerformanceMonitor';
import { SecurityContext } from '../core/security/SecurityContext';
import { CacheManager } from '../core/performance/CacheManager';
import { ResourceOptimizer } from '../core/performance/ResourceOptimizer';
import type { BeliefNode, BeliefRelation } from '../../types/belief';

describe('System Integration Tests', () => {
  let system: BeliefAnalysisSystem;
  let performance: PerformanceMonitor;
  let security: SecurityContext;
  let cache: CacheManager;
  let resources: ResourceOptimizer;

  const testData = {
    beliefs: [
      {
        id: 'b1',
        type: 'core',
        strength: 0.8,
        context: {
          domain: 'test',
          confidence: 0.8
        }
      },
      {
        id: 'b2',
        type: 'core',
        strength: 0.9,
        context: {
          domain: 'test',
          confidence: 0.9
        }
      },
      {
        id: 'b3',
        type: 'core',
        strength: 0.7,
        context: {
          domain: 'test',
          confidence: 0.7
        }
      }
    ] as BeliefNode[],
    relations: [
      {
        id: 'r1',
        sourceId: 'b1',
        targetId: 'b2',
        type: 'supports',
        strength: 0.6
      },
      {
        id: 'r2',
        sourceId: 'b2',
        targetId: 'b3',
        type: 'supports',
        strength: 0.7
      }
    ] as BeliefRelation[]
  };

  beforeEach(() => {
    performance = new PerformanceMonitor();
    security = new SecurityContext();
    cache = new CacheManager();
    resources = new ResourceOptimizer();

    system = new BeliefAnalysisSystem({
      performance,
      security,
      cache
    });
  });

  afterEach(() => {
    system.dispose();
    performance.dispose();
    security.dispose();
    cache.dispose();
    resources.dispose();
  });

  describe('End-to-End Workflow', () => {
    it('complete analysis workflow with security and caching', async () => {
      // 1. Security Setup
      const token = await security.createSession('test-user');
      expect(token).toBeTruthy();

      // 2. Initial Data Load
      await system.loadBeliefData(testData);
      const loadedData = await system.getBeliefData();
      expect(loadedData.beliefs.length).toBe(3);

      // 3. Cache Verification
      const cachedData = await cache.get('belief-data');
      expect(cachedData).toEqual(testData);

      // 4. Pattern Analysis
      const patterns = await system.analyzePatterns();
      expect(patterns).toBeTruthy();
      expect(patterns.length).toBeGreaterThan(0);

      // 5. Performance Monitoring
      const metrics = performance.getMetrics('cpu');
      expect(metrics.length).toBeGreaterThan(0);

      // 6. Resource Management
      const stats = resources.getResourceStats();
      expect(stats.errors).toBe(0);

      // 7. Real-time Updates
      const updatePromise = new Promise<void>(resolve => {
        system.onBeliefUpdate((update: { type: string }) => {
          expect(update.type).toBe('modification');
          resolve();
        });
      });

      await system.updateBelief('b1', { strength: 0.85 }, token);
      await updatePromise;

      // 8. Security Validation
      await expect(
        system.updateBelief('b1', { strength: 0.7 }, 'invalid-token')
      ).rejects.toThrow();
    });
  });

  describe('Performance Under Load', () => {
    it('handles concurrent operations efficiently', async () => {
      const operations = Array.from({ length: 50 }, (_, i) => ({
        type: i % 2 === 0 ? 'read' : 'write',
        id: `belief-${i}`
      }));

      const startTime = Date.now();
      
      await Promise.all(operations.map(op => {
        if (op.type === 'read') {
          return system.getBeliefData();
        } else {
          return system.updateBelief(op.id, { strength: Math.random() });
        }
      }));

      const endTime = Date.now();
      expect(endTime - startTime).toBeLessThan(5000); // 5 seconds max
    });

    it('maintains performance with large datasets', async () => {
      const largeData = {
        beliefs: Array.from({ length: 1000 }, (_, i) => ({
          id: `b${i}`,
          type: 'core',
          strength: Math.random(),
          context: {
            domain: 'test',
            confidence: Math.random()
          }
        })) as BeliefNode[],
        relations: Array.from({ length: 2000 }, (_, i) => ({
          id: `r${i}`,
          sourceId: `b${Math.floor(Math.random() * 1000)}`,
          targetId: `b${Math.floor(Math.random() * 1000)}`,
          type: 'supports',
          strength: Math.random()
        })) as BeliefRelation[]
      };

      const startTime = Date.now();
      await system.loadBeliefData(largeData);
      const loadTime = Date.now() - startTime;

      expect(loadTime).toBeLessThan(1000); // 1 second max for load
      
      const analysisStart = Date.now();
      const patterns = await system.analyzePatterns();
      const analysisTime = Date.now() - analysisStart;

      expect(analysisTime).toBeLessThan(2000); // 2 seconds max for analysis
      expect(patterns.length).toBeGreaterThan(0);
    });
  });

  describe('Error Recovery', () => {
    it('recovers from system errors', async () => {
      // Simulate system crash
      (system as any).beliefData = null;

      // Attempt operation that should fail
      await expect(system.analyzePatterns()).rejects.toThrow();

      // System should recover after reloading data
      await system.loadBeliefData(testData);
      const patterns = await system.analyzePatterns();
      expect(patterns).toBeTruthy();
    });

    it('handles network errors gracefully', async () => {
      // Mock network failure
      vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network error'));

      // System should retry and recover
      await system.loadBeliefData(testData);
      const data = await system.getBeliefData();
      expect(data).toEqual(testData);
    });
  });

  describe('Security Features', () => {
    it('enforces rate limiting', async () => {
      const rapidRequests = Array.from({ length: 100 }, () =>
        security.createSession('test-user')
      );

      await expect(Promise.all(rapidRequests)).rejects.toThrow();
    });

    it('validates permissions correctly', async () => {
      const token = await security.createSession('readonly-user');
      await security.assignUserRole('readonly-user', 'readonly');

      await expect(
        system.updateBelief('b1', { strength: 0.85 }, token)
      ).rejects.toThrow();
    });
  });
}); 