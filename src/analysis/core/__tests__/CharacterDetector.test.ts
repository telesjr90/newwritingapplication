import { CharacterDetector } from '../CharacterDetector';
import { NLPUtils } from '../../../utils/nlpUtils';
import { logger } from '../../../utils/logger';
import {
  DetectedCharacter,
  CharacterDetectionError,
  ValidationResult,
  Mention,
  CharacterTrait
} from '../../../types/dramatica';

// Mock dependencies
jest.mock('../../../utils/nlpUtils');
jest.mock('../../../utils/logger');

describe('CharacterDetector', () => {
  let detector: CharacterDetector;
  let mockNLPUtils: jest.Mocked<NLPUtils>;

  const mockMention: Mention = {
    text: 'John',
    startIndex: 0,
    endIndex: 4,
    confidence: 0.9,
    context: 'John walked into the room.'
  };

  const mockTrait: CharacterTrait = {
    name: 'brave',
    confidence: 0.8,
    sentiment: 0.6,
    source: 'context_analysis'
  };

  const mockCharacter: DetectedCharacter = {
    id: 'char_1',
    name: 'John Doe',
    mentions: [mockMention],
    confidence: 0.9,
    traits: [mockTrait]
  };

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Set up mock implementations
    mockNLPUtils = {
      findNamedEntities: jest.fn().mockResolvedValue([
        {
          text: 'John',
          type: 'PERSON',
          startIndex: 0,
          endIndex: 4,
          confidence: 0.9,
          context: 'John walked into the room.'
        }
      ]),
      findKeyPhrases: jest.fn().mockResolvedValue([
        {
          text: 'brave',
          confidence: 0.8
        }
      ]),
      analyzeSentiment: jest.fn().mockResolvedValue([
        {
          text: 'brave',
          score: 0.6
        }
      ]),
      calculateStringSimilarity: jest.fn().mockReturnValue(0.8),
      calculateTextSimilarity: jest.fn().mockReturnValue(0.7)
    } as any;

    // Create detector instance with mocked dependencies
    detector = new CharacterDetector();
    (detector as any).nlpUtils = mockNLPUtils;
  });

  describe('detect', () => {
    const sampleText = 'John walked into the room. Sarah greeted him warmly.';

    it('should successfully detect characters', async () => {
      const result = await detector.detect(sampleText);

      expect(result).toBeDefined();
      expect(result.characters).toHaveLength(1);
      expect(result.confidence).toBeGreaterThan(0);
      expect(mockNLPUtils.findNamedEntities).toHaveBeenCalledWith(sampleText);
    });

    it('should filter out low-confidence characters', async () => {
      mockNLPUtils.findNamedEntities.mockResolvedValueOnce([
        {
          text: 'John',
          type: 'PERSON',
          startIndex: 0,
          endIndex: 4,
          confidence: 0.9,
          context: 'John walked into the room.'
        },
        {
          text: 'Someone',
          type: 'PERSON',
          startIndex: 20,
          endIndex: 27,
          confidence: 0.3,
          context: 'Someone else was there.'
        }
      ]);

      const result = await detector.detect(sampleText);
      expect(result.characters).toHaveLength(1);
      expect(result.characters[0].confidence).toBeGreaterThanOrEqual(0.5);
    });

    it('should handle detection errors', async () => {
      mockNLPUtils.findNamedEntities.mockRejectedValueOnce(new Error('NLP error'));

      await expect(detector.detect(sampleText))
        .rejects.toThrow(CharacterDetectionError);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should extract character traits', async () => {
      const result = await detector.detect(sampleText);

      expect(result.characters[0].traits).toBeDefined();
      expect(result.characters[0].traits).toHaveLength(1);
      expect(mockNLPUtils.findKeyPhrases).toHaveBeenCalled();
      expect(mockNLPUtils.analyzeSentiment).toHaveBeenCalled();
    });
  });

  describe('validateCharacter', () => {
    it('should validate a valid character', async () => {
      const result = await detector.validateCharacter(mockCharacter);

      expect(result.isValid).toBe(true);
      expect(mockNLPUtils.calculateStringSimilarity).toHaveBeenCalled();
    });

    it('should reject characters with insufficient mentions', async () => {
      const invalidCharacter = {
        ...mockCharacter,
        mentions: []
      };

      const result = await detector.validateCharacter(invalidCharacter);
      expect(result.isValid).toBe(false);
      expect(result.reason).toContain('minimum requirements');
    });

    it('should validate name consistency', async () => {
      mockNLPUtils.calculateStringSimilarity.mockReturnValueOnce(0.2);

      const inconsistentCharacter = {
        ...mockCharacter,
        mentions: [
          mockMention,
          {
            ...mockMention,
            text: 'Jonathan',
            startIndex: 10,
            endIndex: 18
          }
        ]
      };

      const result = await detector.validateCharacter(inconsistentCharacter);
      expect(result.isValid).toBe(false);
      expect(result.reason).toContain('name');
    });

    it('should validate mentions context', async () => {
      mockNLPUtils.calculateTextSimilarity.mockReturnValueOnce(0.1);

      const inconsistentContextCharacter = {
        ...mockCharacter,
        mentions: [
          mockMention,
          {
            ...mockMention,
            context: 'A completely different context'
          }
        ]
      };

      const result = await detector.validateCharacter(inconsistentContextCharacter);
      expect(result.isValid).toBe(false);
      expect(result.reason).toContain('context');
    });

    it('should handle validation errors', async () => {
      mockNLPUtils.calculateStringSimilarity.mockRejectedValueOnce(new Error('Validation error'));

      await expect(detector.validateCharacter(mockCharacter))
        .rejects.toThrow(CharacterDetectionError);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('mergeCharacters', () => {
    it('should merge two similar characters', async () => {
      const char1 = mockCharacter;
      const char2 = {
        ...mockCharacter,
        id: 'char_2',
        mentions: [{
          ...mockMention,
          text: 'Johnny',
          startIndex: 10,
          endIndex: 16
        }]
      };

      const merged = await detector.mergeCharacters([char1, char2]);

      expect(merged).toBeDefined();
      expect(merged.mentions.length).toBe(2);
      expect(merged.confidence).toBeGreaterThan(0);
    });

    it('should handle empty character array', async () => {
      await expect(detector.mergeCharacters([]))
        .rejects.toThrow('No characters to merge');
    });

    it('should return single character unchanged', async () => {
      const merged = await detector.mergeCharacters([mockCharacter]);
      expect(merged).toEqual(mockCharacter);
    });

    it('should merge traits from multiple characters', async () => {
      const char1 = mockCharacter;
      const char2 = {
        ...mockCharacter,
        id: 'char_2',
        traits: [{
          name: 'intelligent',
          confidence: 0.7,
          sentiment: 0.5,
          source: 'context_analysis'
        }]
      };

      const merged = await detector.mergeCharacters([char1, char2]);
      expect(merged.traits!.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle merge errors', async () => {
      mockNLPUtils.calculateTextSimilarity.mockRejectedValueOnce(new Error('Merge error'));

      await expect(detector.mergeCharacters([mockCharacter, mockCharacter]))
        .rejects.toThrow(CharacterDetectionError);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('isSameCharacter', () => {
    it('should identify exact name matches', () => {
      const char1 = mockCharacter;
      const char2 = { ...mockCharacter, id: 'char_2' };

      const result = detector.isSameCharacter(char1, char2);
      expect(result).toBe(true);
    });

    it('should identify similar names', () => {
      const char1 = mockCharacter;
      const char2 = {
        ...mockCharacter,
        id: 'char_2',
        name: 'Johnny Doe'
      };

      mockNLPUtils.calculateStringSimilarity.mockReturnValueOnce(0.9);

      const result = detector.isSameCharacter(char1, char2);
      expect(result).toBe(true);
    });

    it('should identify characters with overlapping mentions', () => {
      const char1 = mockCharacter;
      const char2 = {
        ...mockCharacter,
        id: 'char_2',
        name: 'Different Name',
        mentions: [{
          ...mockMention,
          startIndex: 2,
          endIndex: 6
        }]
      };

      const result = detector.isSameCharacter(char1, char2);
      expect(result).toBe(true);
    });

    it('should handle comparison errors', () => {
      mockNLPUtils.calculateStringSimilarity.mockImplementationOnce(() => {
        throw new Error('Comparison error');
      });

      const result = detector.isSameCharacter(mockCharacter, mockCharacter);
      expect(result).toBe(false);
      expect(logger.error).toHaveBeenCalled();
    });
  });
}); 