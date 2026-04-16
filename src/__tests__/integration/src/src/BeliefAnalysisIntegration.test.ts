import { BeliefNode, BeliefRelation } from '../../types/belief';
import { ContextAwarePatternMatcher } from '../core/analysis/PatternRecognitionModel';
import { FuzzyMatcher } from '../../utils/analysis/FuzzyMatcher';
import { HistoricalPatternTracker } from '../core/analysis/HistoricalPatternTracker';

describe('Belief Analysis Integration Tests', () => {
  let patternMatcher: ContextAwarePatternMatcher;
  let fuzzyMatcher: FuzzyMatcher;
  let historicalTracker: HistoricalPatternTracker;
  
  const testBeliefs: BeliefNode[] = [
    {
      id: 'belief1',
      type: 'core',
      strength: 0.8,
      context: {
        domain: 'personal',
        timeframe: 'present',
        confidence: 0.9
      }
    },
    {
      id: 'belief2',
      type: 'derived',
      strength: 0.6,
      context: {
        domain: 'professional',
        timeframe: 'future',
        confidence: 0.7
      }
    }
  ];

  const testRelations: BeliefRelation[] = [
    {
      id: 'relation1',
      sourceId: 'belief1',
      targetId: 'belief2',
      type: 'influences',
      strength: 0.75
    }
  ];

  beforeEach(() => {
    patternMatcher = new ContextAwarePatternMatcher();
    fuzzyMatcher = new FuzzyMatcher();
    historicalTracker = new HistoricalPatternTracker();
  });

  describe('Pattern Recognition Pipeline', () => {
    it('should detect patterns and track their evolution', async () => {
      // Step 1: Pattern Detection
      const patterns = await patternMatcher.detectPatterns(
        testBeliefs,
        testRelations,
        { domain: 'personal', timeframe: 'present' }
      );

      expect(patterns).toBeDefined();
      expect(patterns.length).toBeGreaterThan(0);
      
      // Step 2: Pattern Tracking
      const patternId = patterns[0].patternId;
      await historicalTracker.trackPattern(
        patternId,
        testBeliefs,
        testRelations,
        Date.now()
      );

      const history = await historicalTracker.getPatternHistory(patternId);
      expect(history).toBeDefined();
      expect(history?.evolution.length).toBeGreaterThan(0);
    });

    it('should identify similar beliefs using fuzzy matching', async () => {
      const targetBelief = testBeliefs[0];
      const similarBeliefs = await fuzzyMatcher.findSimilarBeliefs(
        targetBelief,
        testBeliefs,
        testRelations
      );

      expect(similarBeliefs).toBeDefined();
      expect(similarBeliefs.length).toBeGreaterThan(0);
      expect(similarBeliefs[0].similarity).toBeGreaterThan(0.5);
    });
  });

  describe('Historical Analysis Integration', () => {
    it('should track and analyze pattern evolution over time', async () => {
      const patternId = 'test-pattern';
      
      // Track pattern at different times
      const timestamps = [
        Date.now(),
        Date.now() + 1000 * 60,
        Date.now() + 1000 * 120
      ];

      for (const timestamp of timestamps) {
        await historicalTracker.trackPattern(
          patternId,
          testBeliefs,
          testRelations,
          timestamp
        );
      }

      const evolution = await historicalTracker.analyzeEvolution(patternId);
      expect(evolution).toBeDefined();
      expect(evolution.stability).toBeGreaterThan(0);
      expect(evolution.trends).toBeDefined();
    });
  });

  describe('Cross-Component Integration', () => {
    it('should maintain consistency across different analysis components', async () => {
      // Step 1: Pattern Detection
      const patterns = await patternMatcher.detectPatterns(
        testBeliefs,
        testRelations,
        { domain: 'personal', timeframe: 'present' }
      );

      // Step 2: Fuzzy Matching
      const similarBeliefs = await fuzzyMatcher.findSimilarBeliefs(
        testBeliefs[0],
        testBeliefs,
        testRelations
      );

      // Step 3: Historical Tracking
      const patternId = patterns[0].patternId;
      await historicalTracker.trackPattern(
        patternId,
        testBeliefs,
        testRelations,
        Date.now()
      );

      // Verify consistency
      const history = await historicalTracker.getPatternHistory(patternId);
      expect(history?.nodes).toContain(similarBeliefs[0].targetId);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty belief sets gracefully', async () => {
      const patterns = await patternMatcher.detectPatterns(
        [],
        [],
        { domain: 'personal', timeframe: 'present' }
      );
      expect(patterns).toEqual([]);
    });

    it('should handle invalid pattern IDs', async () => {
      await expect(
        historicalTracker.getPatternHistory('non-existent')
      ).resolves.toBeNull();
    });

    it('should handle malformed belief nodes', async () => {
      const malformedBelief = { id: 'bad' } as BeliefNode;
      await expect(
        fuzzyMatcher.findSimilarBeliefs(malformedBelief, testBeliefs, testRelations)
      ).rejects.toThrow();
    });
  });
}); 