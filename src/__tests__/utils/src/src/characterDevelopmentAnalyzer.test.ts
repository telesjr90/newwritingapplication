import { CharacterDevelopmentAnalyzer } from './characterDevelopmentAnalyzer';
import { ConflictDetector } from './conflictDetector';
import { EmotionAnalyzer } from './emotionAnalyzer';
import { NLPProcessor } from './nlp/processor';

interface Character {
  id: string;
  name: string;
  type: string;
  mentions: Array<{
    text: { content: string; beginOffset: number };
    type: string;
    sentiment: { magnitude: number; score: number };
  }>;
  salience: number;
  traits: string[];
}

interface CharacterArc {
  characterId: string;
  arc: string;
  development: {
    complexity: number;
    consistency: number;
    impact: number;
  };
}

interface AnalysisResult {
  characters: Character[];
  arcs: CharacterArc[];
  relationships: Array<{
    character1Id: string;
    character2Id: string;
    type: string;
    strength: number;
  }>;
  analysis: {
    mainCharacters: string[];
    arcTypes: {
      transformation: number;
      [key: string]: number;
    };
    relationshipDynamics: {
      allied: number;
      averageStrength: number;
      [key: string]: number;
    };
    recommendations: string[];
  };
}

// Mock dependencies
jest.mock('./nlp/processor');
jest.mock('./emotionAnalyzer');
jest.mock('./conflictDetector');

describe('CharacterDevelopmentAnalyzer', () => {
  let analyzer: CharacterDevelopmentAnalyzer;
  let mockNLP: jest.Mocked<NLPProcessor>;
  let mockEmotionAnalyzer: jest.Mocked<EmotionAnalyzer>;
  let mockConflictDetector: jest.Mocked<ConflictDetector>;

  const mockText = `
    John faced the challenge with determination.
    Sarah helped him through the difficult times,
    while Mike opposed their every move.
  `;

  const mockEntities = [
    {
      id: '1',
      name: 'John',
      type: 'PERSON',
      mentions: [
        {
          text: { content: 'John', beginOffset: 0 },
          type: 'PROPER',
          sentiment: { magnitude: 0.8, score: 0.6 },
        },
      ],
      salience: 0.8,
      traits: ['determined', 'brave'],
    },
    {
      id: '2',
      name: 'Sarah',
      type: 'PERSON',
      mentions: [
        {
          text: { content: 'Sarah', beginOffset: 50 },
          type: 'PROPER',
          sentiment: { magnitude: 0.7, score: 0.5 },
        },
      ],
      salience: 0.6,
      traits: ['helpful', 'supportive'],
    },
  ];

  beforeEach(() => {
    mockNLP = {
      processText: jest.fn(),
      initialize: jest.fn(),
    } as unknown as jest.Mocked<NLPProcessor>;

    mockEmotionAnalyzer = {
      analyze: jest.fn(),
      initialize: jest.fn(),
    } as unknown as jest.Mocked<EmotionAnalyzer>;

    mockConflictDetector = {
      detectConflicts: jest.fn(),
      initialize: jest.fn(),
    } as unknown as jest.Mocked<ConflictDetector>;

    analyzer = new CharacterDevelopmentAnalyzer();
    analyzer.initialize(mockNLP, mockEmotionAnalyzer, mockConflictDetector);
  });

  describe('analyzeCharacterDevelopment', () => {
    it('successfully analyzes character development', async () => {
      mockNLP.processText.mockResolvedValue({
        entities: mockEntities,
        entitySentiments: [
          { name: 'John', sentiment: { score: 0.6, magnitude: 0.8 } },
          { name: 'Sarah', sentiment: { score: 0.5, magnitude: 0.7 } },
        ],
      });

      mockEmotionAnalyzer.analyze.mockResolvedValue({
        emotionalProfile: {
          complexity: 0.8,
          stability: 0.7,
          dominantEmotion: 'determination',
        },
      });

      mockConflictDetector.detectConflicts.mockResolvedValue({
        conflicts: [
          {
            type: 'character',
            entities: mockEntities,
            intensity: 0.7,
          },
        ],
        analysis: {
          primaryConflictType: 'external',
          overallIntensity: 0.7,
          emotionalImpact: { score: 0.8 },
          progression: 'escalating',
        },
        recommendations: ['Develop the conflict further'],
      });

      const result = await analyzer.analyzeCharacterDevelopment(mockText);

      expect(result).toBeDefined();
      expect(result.analysis.mainCharacters).toContain('John');
      expect(result.analysis.arcTypes).toHaveProperty('transformation');
      expect(result.analysis.relationshipDynamics).toHaveProperty('allied');
      expect(result.analysis.recommendations).toHaveLength(1);
    });

    it('handles empty text input', async () => {
      await expect(analyzer.analyzeCharacterDevelopment('')).rejects.toThrow(
        'Empty text input'
      );
    });

    it('handles missing character data', async () => {
      mockNLP.processText.mockResolvedValue({
        entities: [],
        entitySentiments: [],
      });

      const result = await analyzer.analyzeCharacterDevelopment(mockText);
      expect(result.characters).toHaveLength(0);
    });
  });
});
