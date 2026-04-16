import { DramaticaAnalyzer } from '../DramaticaAnalyzer';
import { CharacterDetector } from '../CharacterDetector';
import { RelationshipAnalyzer } from '../RelationshipAnalyzer';
import { NLPUtils } from '../../../utils/nlpUtils';
import { logger } from '../../../utils/logger';
import {
  DetectedCharacter,
  DramaticaAnalysis,
  CharacterDetectionError,
  RelationshipAnalysisError,
  ValidationError
} from '../../../types/dramatica';

// Mock dependencies
jest.mock('../CharacterDetector');
jest.mock('../RelationshipAnalyzer');
jest.mock('../../../utils/nlpUtils');
jest.mock('../../../utils/logger');

describe('DramaticaAnalyzer', () => {
  let analyzer: DramaticaAnalyzer;
  let mockCharacterDetector: jest.Mocked<CharacterDetector>;
  let mockRelationshipAnalyzer: jest.Mocked<RelationshipAnalyzer>;
  let mockNLPUtils: jest.Mocked<NLPUtils>;

  const mockCharacter: DetectedCharacter = {
    id: 'char_1',
    name: 'John Doe',
    mentions: [
      {
        text: 'John',
        startIndex: 0,
        endIndex: 4,
        confidence: 0.9,
        context: 'John walked into the room.'
      }
    ],
    confidence: 0.9,
    traits: [
      {
        name: 'brave',
        confidence: 0.8,
        sentiment: 0.6,
        source: 'context_analysis'
      }
    ]
  };

  const mockAnalysis: DramaticaAnalysis = {
    characters: [mockCharacter],
    relationships: [
      {
        sourceId: 'char_1',
        targetId: 'char_2',
        type: 'friend',
        strength: 0.8,
        sentiment: 0.7,
        interactions: []
      }
    ],
    graph: {
      nodes: ['char_1', 'char_2'],
      edges: [
        {
          source: 'char_1',
          target: 'char_2',
          weight: 0.8
        }
      ],
      timestamp: Date.now()
    },
    metrics: {
      processingTime: 100,
      textLength: 1000,
      characterCount: 2,
      relationshipCount: 1,
      averageSentiment: 0.7,
      averageStrength: 0.8,
      sentimentVariance: 0.1,
      strengthVariance: 0.1,
      relationshipTypes: {
        friend: 1,
        enemy: 0,
        romantic: 0,
        colleague: 0,
        family: 0,
        mentor: 0,
        rival: 0,
        unknown: 0
      },
      timestamp: Date.now()
    }
  };

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Set up mock implementations
    mockCharacterDetector = {
      detect: jest.fn().mockResolvedValue({ characters: [mockCharacter], confidence: 0.9 }),
      validateCharacter: jest.fn().mockResolvedValue({ isValid: true }),
      mergeCharacters: jest.fn().mockResolvedValue(mockCharacter),
      isSameCharacter: jest.fn().mockReturnValue(false)
    } as any;

    mockRelationshipAnalyzer = {
      analyzeRelationships: jest.fn().mockResolvedValue({
        relationships: mockAnalysis.relationships,
        graph: mockAnalysis.graph,
        metrics: mockAnalysis.metrics
      }),
      findStrongestRelationships: jest.fn().mockResolvedValue([]),
      calculateNetworkMetrics: jest.fn().mockResolvedValue({})
    } as any;

    mockNLPUtils = {
      cleanText: jest.fn().mockImplementation(text => text),
      extractDialogue: jest.fn().mockImplementation(text => text)
    } as any;

    // Create analyzer instance with mocked dependencies
    analyzer = new DramaticaAnalyzer();
    (analyzer as any).characterDetector = mockCharacterDetector;
    (analyzer as any).relationshipAnalyzer = mockRelationshipAnalyzer;
    (analyzer as any).nlpUtils = mockNLPUtils;
  });

  describe('constructor', () => {
    it('should initialize with default options', () => {
      const analyzer = new DramaticaAnalyzer();
      expect(analyzer).toBeDefined();
      expect(logger.info).toHaveBeenCalledWith(
        'DramaticaAnalyzer initialized with options:',
        expect.any(Object)
      );
    });

    it('should initialize with custom options', () => {
      const options = {
        confidenceThreshold: 0.8,
        relationshipThreshold: 0.6,
        includeDialogue: false,
        includeSentiment: false,
        maxCharacters: 30
      };
      const analyzer = new DramaticaAnalyzer(options);
      expect(analyzer).toBeDefined();
      expect(logger.info).toHaveBeenCalledWith(
        'DramaticaAnalyzer initialized with options:',
        expect.objectContaining(options)
      );
    });
  });

  describe('analyze', () => {
    const sampleText = 'John walked into the room. Sarah greeted him warmly.';

    it('should successfully analyze text', async () => {
      const analysis = await analyzer.analyze(sampleText);
      
      expect(analysis).toBeDefined();
      expect(analysis.characters).toHaveLength(1);
      expect(analysis.relationships).toHaveLength(1);
      expect(analysis.graph).toBeDefined();
      expect(analysis.metrics).toBeDefined();

      expect(mockNLPUtils.cleanText).toHaveBeenCalledWith(sampleText);
      expect(mockCharacterDetector.detect).toHaveBeenCalled();
      expect(mockRelationshipAnalyzer.analyzeRelationships).toHaveBeenCalled();
    });

    it('should filter characters based on confidence threshold', async () => {
      mockCharacterDetector.detect.mockResolvedValueOnce({
        characters: [
          { ...mockCharacter, confidence: 0.9 },
          { ...mockCharacter, confidence: 0.5 }
        ],
        confidence: 0.7
      });

      const analysis = await analyzer.analyze(sampleText);
      expect(analysis.characters).toHaveLength(1);
      expect(analysis.characters[0].confidence).toBeGreaterThanOrEqual(0.7);
    });

    it('should limit the number of characters', async () => {
      const manyCharacters = Array(60).fill(mockCharacter);
      mockCharacterDetector.detect.mockResolvedValueOnce({
        characters: manyCharacters,
        confidence: 0.9
      });

      const analysis = await analyzer.analyze(sampleText);
      expect(analysis.characters.length).toBeLessThanOrEqual(50);
    });

    it('should handle character detection errors', async () => {
      mockCharacterDetector.detect.mockRejectedValueOnce(
        new CharacterDetectionError('Detection failed')
      );

      await expect(analyzer.analyze(sampleText)).rejects.toThrow(CharacterDetectionError);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle relationship analysis errors', async () => {
      mockRelationshipAnalyzer.analyzeRelationships.mockRejectedValueOnce(
        new RelationshipAnalysisError('Analysis failed')
      );

      await expect(analyzer.analyze(sampleText)).rejects.toThrow(RelationshipAnalysisError);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should emit progress events', async () => {
      const progressEvents: any[] = [];
      analyzer.on('progress', (progress) => {
        progressEvents.push(progress);
      });

      await analyzer.analyze(sampleText);

      expect(progressEvents.length).toBeGreaterThan(0);
      expect(progressEvents[0]).toMatchObject({
        percentage: expect.any(Number),
        stage: expect.any(String),
        timestamp: expect.any(Number)
      });
    });
  });

  describe('analyzeIncremental', () => {
    const newText = 'John entered the library. Mary was reading a book.';

    it('should analyze new text and merge with previous analysis', async () => {
      const analysis = await analyzer.analyzeIncremental(newText, mockAnalysis);

      expect(analysis).toBeDefined();
      expect(mockNLPUtils.cleanText).toHaveBeenCalledWith(newText);
      expect(mockCharacterDetector.detect).toHaveBeenCalled();
      expect(mockRelationshipAnalyzer.analyzeRelationships).toHaveBeenCalled();
    });

    it('should merge characters from previous analysis', async () => {
      mockCharacterDetector.detect.mockResolvedValueOnce({
        characters: [{ ...mockCharacter, name: 'Mary' }],
        confidence: 0.9
      });

      const analysis = await analyzer.analyzeIncremental(newText, mockAnalysis);
      expect(analysis.characters.length).toBeGreaterThan(mockAnalysis.characters.length);
    });

    it('should handle validation errors during incremental analysis', async () => {
      mockCharacterDetector.validateCharacter.mockRejectedValueOnce(
        new ValidationError('Validation failed')
      );

      await expect(analyzer.analyzeIncremental(newText, mockAnalysis))
        .rejects.toThrow(ValidationError);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should update metrics for combined analysis', async () => {
      const analysis = await analyzer.analyzeIncremental(newText, mockAnalysis);

      expect(analysis.metrics.textLength).toBe(
        newText.length + mockAnalysis.metrics.textLength
      );
      expect(analysis.metrics.processingTime).toBeDefined();
      expect(analysis.metrics.characterCount).toBeDefined();
    });
  });

  describe('exportAnalysis', () => {
    it('should throw not implemented error', async () => {
      await expect(analyzer.exportAnalysis('json'))
        .rejects.toThrow('Export functionality not implemented yet');
    });
  });
}); 