import { RelationshipAnalyzer } from '../RelationshipAnalyzer';
import { NLPUtils } from '../../../utils/nlpUtils';
import { logger } from '../../../utils/logger';
import {
  DetectedCharacter,
  AnalyzedRelationship,
  RelationshipAnalysisResult,
  Interaction,
  RelationshipAnalysisError
} from '../../../types/dramatica';

// Mock dependencies
jest.mock('../../../utils/nlpUtils');
jest.mock('../../../utils/logger');

describe('RelationshipAnalyzer', () => {
  let analyzer: RelationshipAnalyzer;
  let mockNLPUtils: jest.Mocked<NLPUtils>;

  const mockInteraction: Interaction = {
    sourceId: 'char_1',
    targetId: 'char_2',
    context: 'John greeted Sarah warmly.',
    sentiment: 0.7,
    confidence: 0.8,
    timestamp: Date.now()
  };

  const mockCharacter1: DetectedCharacter = {
    id: 'char_1',
    name: 'John',
    mentions: [
      {
        text: 'John',
        startIndex: 0,
        endIndex: 4,
        confidence: 0.9,
        context: 'John greeted Sarah warmly.'
      }
    ],
    confidence: 0.9,
    traits: []
  };

  const mockCharacter2: DetectedCharacter = {
    id: 'char_2',
    name: 'Sarah',
    mentions: [
      {
        text: 'Sarah',
        startIndex: 13,
        endIndex: 18,
        confidence: 0.9,
        context: 'John greeted Sarah warmly.'
      }
    ],
    confidence: 0.9,
    traits: []
  };

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Set up mock implementations
    mockNLPUtils = {
      analyzeSentiment: jest.fn().mockResolvedValue([
        {
          text: 'greeted warmly',
          score: 0.7
        }
      ]),
      classifyText: jest.fn().mockResolvedValue({
        category: 'friendly',
        confidence: 0.8
      }),
      calculateTextSimilarity: jest.fn().mockReturnValue(0.7)
    } as any;

    // Create analyzer instance with mocked dependencies
    analyzer = new RelationshipAnalyzer();
    (analyzer as any).nlpUtils = mockNLPUtils;
  });

  describe('analyzeRelationships', () => {
    it('should successfully analyze relationships between characters', async () => {
      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result).toBeDefined();
      expect(result.relationships).toBeDefined();
      expect(result.graph).toBeDefined();
      expect(result.metrics).toBeDefined();
      expect(mockNLPUtils.analyzeSentiment).toHaveBeenCalled();
    });

    it('should filter relationships based on threshold', async () => {
      mockNLPUtils.analyzeSentiment.mockResolvedValueOnce([
        {
          text: 'interaction',
          score: 0.2
        }
      ]);

      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships.length).toBeLessThanOrEqual(1);
      expect(result.relationships.every(r => r.strength >= 0.3)).toBe(true);
    });

    it('should create relationship graph', async () => {
      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.graph.nodes).toContain(mockCharacter1.id);
      expect(result.graph.nodes).toContain(mockCharacter2.id);
      expect(result.graph.edges).toBeDefined();
      expect(result.graph.timestamp).toBeDefined();
    });

    it('should calculate relationship metrics', async () => {
      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.metrics.averageSentiment).toBeDefined();
      expect(result.metrics.averageStrength).toBeDefined();
      expect(result.metrics.relationshipTypes).toBeDefined();
      expect(result.metrics.timestamp).toBeDefined();
    });

    it('should handle analysis errors', async () => {
      mockNLPUtils.analyzeSentiment.mockRejectedValueOnce(new Error('Analysis error'));

      const characters = [mockCharacter1, mockCharacter2];
      await expect(analyzer.analyzeRelationships(characters))
        .rejects.toThrow(RelationshipAnalysisError);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('findStrongestRelationships', () => {
    it('should find strongest relationships for a character', async () => {
      const relationships = await analyzer.findStrongestRelationships(mockCharacter1);

      expect(relationships).toBeDefined();
      expect(Array.isArray(relationships)).toBe(true);
      expect(relationships.every(r => r.sourceId === mockCharacter1.id)).toBe(true);
    });

    it('should sort relationships by strength', async () => {
      const mockRelationships = [
        { ...mockInteraction, strength: 0.5 },
        { ...mockInteraction, strength: 0.8 },
        { ...mockInteraction, strength: 0.3 }
      ];

      (analyzer as any).analyzeCharacterRelationships = jest.fn()
        .mockResolvedValue(mockRelationships);

      const relationships = await analyzer.findStrongestRelationships(mockCharacter1);
      expect(relationships[0].strength).toBeGreaterThanOrEqual(relationships[1].strength);
    });

    it('should handle errors finding relationships', async () => {
      (analyzer as any).analyzeCharacterRelationships = jest.fn()
        .mockRejectedValue(new Error('Analysis error'));

      await expect(analyzer.findStrongestRelationships(mockCharacter1))
        .rejects.toThrow(RelationshipAnalysisError);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('calculateNetworkMetrics', () => {
    it('should calculate network metrics', async () => {
      const metrics = await analyzer.calculateNetworkMetrics();

      expect(metrics).toBeDefined();
      expect(metrics.centrality).toBeDefined();
      expect(metrics.clustering).toBeDefined();
      expect(metrics.density).toBeDefined();
      expect(metrics.timestamp).toBeDefined();
    });

    it('should handle errors calculating metrics', async () => {
      (analyzer as any).calculateCentralityMeasures = jest.fn()
        .mockImplementation(() => {
          throw new Error('Metrics error');
        });

      await expect(analyzer.calculateNetworkMetrics())
        .rejects.toThrow(RelationshipAnalysisError);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('relationship type determination', () => {
    it('should determine friendly relationship type', async () => {
      mockNLPUtils.classifyText.mockResolvedValueOnce({
        category: 'friendly',
        confidence: 0.8
      });
      mockNLPUtils.analyzeSentiment.mockResolvedValueOnce([
        { text: 'interaction', score: 0.7 }
      ]);

      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships[0].type).toBe('friend');
    });

    it('should determine hostile relationship type', async () => {
      mockNLPUtils.classifyText.mockResolvedValueOnce({
        category: 'hostile',
        confidence: 0.8
      });
      mockNLPUtils.analyzeSentiment.mockResolvedValueOnce([
        { text: 'interaction', score: -0.7 }
      ]);

      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships[0].type).toBe('enemy');
    });

    it('should determine romantic relationship type', async () => {
      mockNLPUtils.classifyText.mockResolvedValueOnce({
        category: 'romantic',
        confidence: 0.8
      });
      mockNLPUtils.analyzeSentiment.mockResolvedValueOnce([
        { text: 'interaction', score: 0.8 }
      ]);

      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships[0].type).toBe('romantic');
    });

    it('should default to unknown relationship type', async () => {
      mockNLPUtils.classifyText.mockResolvedValueOnce({
        category: 'unknown',
        confidence: 0.5
      });
      mockNLPUtils.analyzeSentiment.mockResolvedValueOnce([
        { text: 'interaction', score: 0 }
      ]);

      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships[0].type).toBe('unknown');
    });
  });

  describe('interaction detection', () => {
    it('should detect interactions within window size', async () => {
      const char1 = {
        ...mockCharacter1,
        mentions: [{
          ...mockCharacter1.mentions[0],
          startIndex: 0,
          endIndex: 4
        }]
      };

      const char2 = {
        ...mockCharacter2,
        mentions: [{
          ...mockCharacter2.mentions[0],
          startIndex: 50,
          endIndex: 55
        }]
      };

      const characters = [char1, char2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships.length).toBe(0);
    });

    it('should calculate interaction confidence', async () => {
      const characters = [mockCharacter1, mockCharacter2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships[0].strength).toBeDefined();
      expect(result.relationships[0].strength).toBeGreaterThan(0);
    });

    it('should handle overlapping interactions', async () => {
      const char1 = {
        ...mockCharacter1,
        mentions: [
          ...mockCharacter1.mentions,
          {
            text: 'John',
            startIndex: 100,
            endIndex: 104,
            confidence: 0.9,
            context: 'John spoke to Sarah again.'
          }
        ]
      };

      const char2 = {
        ...mockCharacter2,
        mentions: [
          ...mockCharacter2.mentions,
          {
            text: 'Sarah',
            startIndex: 113,
            endIndex: 118,
            confidence: 0.9,
            context: 'John spoke to Sarah again.'
          }
        ]
      };

      const characters = [char1, char2];
      const result = await analyzer.analyzeRelationships(characters);

      expect(result.relationships[0].interactions.length).toBeGreaterThan(1);
    });
  });
}); 