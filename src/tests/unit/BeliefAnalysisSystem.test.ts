import { BeliefAnalysisSystem } from '../../components/BeliefAnalysisSystem';
import { PerformanceMonitor } from '../core/performance/PerformanceMonitor';
import { SecurityContext } from '../core/security/SecurityContext';
import { CacheManager } from '../core/performance/CacheManager';

describe('BeliefAnalysisSystem', () => {
  let system: BeliefAnalysisSystem;
  let performance: PerformanceMonitor;
  let security: SecurityContext;
  let cache: CacheManager;

  const mockData = {
    beliefs: [
      { id: 'b1', content: 'Test belief 1', confidence: 0.8 },
      { id: 'b2', content: 'Test belief 2', confidence: 0.9 },
      { id: 'b3', content: 'Test belief 3', confidence: 0.7 }
    ],
    relations: [
      { source: 'b1', target: 'b2', strength: 0.6 },
      { source: 'b2', target: 'b3', strength: 0.7 }
    ]
  };

  beforeEach(() => {
    performance = new PerformanceMonitor();
    security = new SecurityContext();
    cache = new CacheManager();
    system = new BeliefAnalysisSystem({ performance, security });
  });

  afterEach(() => {
    performance.dispose();
    security.dispose();
    cache.dispose();
  });

  describe('Data Management', () => {
    test('loads and retrieves belief data correctly', async () => {
      await system.loadBeliefData(mockData);
      const data = await system.getBeliefData();
      expect(data).toEqual(mockData);
    });

    test('updates beliefs atomically', async () => {
      await system.loadBeliefData(mockData);
      await system.updateBelief('b1', { confidence: 0.85 });
      const data = await system.getBeliefData();
      expect(data.beliefs[0].confidence).toBe(0.85);
    });

    test('handles invalid belief updates', async () => {
      await system.loadBeliefData(mockData);
      await expect(
        system.updateBelief('invalid-id', { confidence: 0.5 })
      ).rejects.toThrow();
    });

    test('validates belief data structure', async () => {
      const invalidData = {
        beliefs: [{ invalid: 'structure' }],
        relations: []
      };
      await expect(system.loadBeliefData(invalidData)).rejects.toThrow();
    });
  });

  describe('Analysis Features', () => {
    beforeEach(async () => {
      await system.loadBeliefData(mockData);
    });

    test('identifies hierarchical relationships', async () => {
      const hierarchy = await system.identifyHierarchy();
      expect(hierarchy.rootNodes).toContain('b1');
      expect(hierarchy.childNodes.get('b1')).toBeDefined();
    });

    test('detects cognitive dissonance', async () => {
      const dissonance = await system.detectDissonance();
      expect(Array.isArray(dissonance)).toBe(true);
      expect(dissonance.every(d => 
        d.beliefIds.length >= 2 && d.severity >= 0 && d.severity <= 1
      )).toBe(true);
    });

    test('analyzes belief patterns', async () => {
      const patterns = await system.analyzePatterns();
      expect(patterns.length).toBeGreaterThan(0);
      expect(patterns[0]).toHaveProperty('confidence');
      expect(patterns[0]).toHaveProperty('beliefs');
    });

    test('tracks historical changes', async () => {
      await system.updateBelief('b1', { confidence: 0.85 });
      await system.updateBelief('b1', { confidence: 0.9 });
      const history = await system.getBeliefHistory('b1');
      expect(history.length).toBe(3); // Initial + 2 updates
    });
  });

  describe('Real-time Updates', () => {
    test('notifies subscribers of belief changes', async () => {
      const handler = jest.fn();
      system.onBeliefUpdate(handler);
      
      await system.loadBeliefData(mockData);
      await system.updateBelief('b1', { confidence: 0.85 });
      
      expect(handler).toHaveBeenCalledWith(expect.objectContaining({
        type: 'modification',
        beliefId: 'b1'
      }));
    });

    test('handles multiple subscribers correctly', async () => {
      const handlers = [jest.fn(), jest.fn(), jest.fn()];
      handlers.forEach(h => system.onBeliefUpdate(h));
      
      await system.updateBelief('b1', { confidence: 0.85 });
      
      handlers.forEach(h => expect(h).toHaveBeenCalledTimes(1));
    });

    test('allows subscriber unsubscription', async () => {
      const handler = jest.fn();
      const unsubscribe = system.onBeliefUpdate(handler);
      
      unsubscribe();
      await system.updateBelief('b1', { confidence: 0.85 });
      
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('Security Integration', () => {
    test('requires authentication for sensitive operations', async () => {
      await security.createSession('test-user');
      const token = await security.validateSession('test-token');
      
      expect(token).toBeFalsy();
      await expect(
        system.updateBelief('b1', { confidence: 0.85 }, undefined)
      ).rejects.toThrow();
    });

    test('validates user permissions', async () => {
      const token = await security.createSession('test-user');
      await security.assignUserRole('test-user', 'readonly');
      
      await expect(
        system.updateBelief('b1', { confidence: 0.85 }, token)
      ).rejects.toThrow();
    });
  });

  describe('Performance Integration', () => {
    test('tracks operation performance', async () => {
      await system.loadBeliefData(mockData);
      const metrics = performance.getMetrics('cpu');
      expect(metrics.length).toBeGreaterThan(0);
    });

    test('optimizes repeated operations', async () => {
      const times: number[] = [];
      
      for (let i = 0; i < 3; i++) {
        const start = performance.now();
        await system.analyzePatterns();
        times.push(performance.now() - start);
      }
      
      expect(times[2]).toBeLessThan(times[0]); // Should get faster
    });
  });

  describe('Error Handling', () => {
    test('handles concurrent modification errors', async () => {
      const updates = Array.from({ length: 10 }, () =>
        system.updateBelief('b1', { confidence: Math.random() })
      );
      
      await expect(Promise.all(updates)).resolves.toBeDefined();
    });

    test('recovers from analysis errors', async () => {
      // Corrupt internal state
      (system as any).beliefData = null;
      
      await expect(system.analyzePatterns()).rejects.toThrow();
      await system.loadBeliefData(mockData);
      await expect(system.analyzePatterns()).resolves.toBeDefined();
    });
  });
}); 