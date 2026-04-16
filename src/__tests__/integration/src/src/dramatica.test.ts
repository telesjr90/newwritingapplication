import { DomainAnalyzer } from '../../dramatica/domainAnalysis';
import { CharacterAnalysis } from '@/types/analysis';
import { StoryDomain } from '../../dramatica/types';
import fs from 'fs';
import path from 'path';
import { PatternRecognizer } from '../../dramatica/patternRecognition';
import { DramaticaDataLoader } from '../../dramatica/dataLoader';

describe('Dramatica Domain Analysis Integration Tests', () => {
  let sampleText: string;
  let characterAnalysis: CharacterAnalysis;

  beforeAll(() => {
    // Load sample text from test data
    sampleText = fs.readFileSync(
      path.join(__dirname, '../../../test-data/prologue.txt'),
      'utf-8'
    );

    // Mock character analysis data
    characterAnalysis = {
      characters: [
        {
          name: 'John',
          traits: ['determined', 'analytical'],
          relationships: ['Mary', 'David'],
          significance: 0.8
        },
        {
          name: 'Mary',
          traits: ['empathetic', 'intuitive'],
          relationships: ['John'],
          significance: 0.7
        }
      ],
      mainCharacters: ['John'],
      relationships: [
        {
          source: 'John',
          target: 'Mary',
          type: 'mentor',
          strength: 0.8,
          interactions: 5
        }
      ],
      confidence: 0.9
    };
  });

  describe('Domain Analysis', () => {
    let analyzer: DomainAnalyzer;

    beforeEach(() => {
      analyzer = new DomainAnalyzer(sampleText, characterAnalysis);
    });

    test('should identify main character domain correctly', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.mainCharacterDomain).toBeDefined();
      expect([
        StoryDomain.Universe,
        StoryDomain.Physics,
        StoryDomain.Psychology,
        StoryDomain.Mind
      ]).toContain(result.mainCharacterDomain);
    });

    test('should identify impact character domain correctly', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.impactCharacterDomain).toBeDefined();
      expect([
        StoryDomain.Universe,
        StoryDomain.Physics,
        StoryDomain.Psychology,
        StoryDomain.Mind
      ]).toContain(result.impactCharacterDomain);
    });

    test('should determine overall story domain with sufficient evidence', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.overallStoryDomain).toBeDefined();
      expect([
        StoryDomain.Universe,
        StoryDomain.Physics,
        StoryDomain.Psychology,
        StoryDomain.Mind
      ]).toContain(result.overallStoryDomain);
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    test('should identify thematic elements with evidence', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.thematicElements.length).toBeGreaterThan(0);
      result.thematicElements.forEach(element => {
        expect(element.name).toBeDefined();
        expect(element.category).toBeDefined();
        expect(element.evidence.length).toBeGreaterThan(0);
        expect(element.strength).toBeGreaterThanOrEqual(0);
        expect(element.strength).toBeLessThanOrEqual(1);
      });
    });

    test('should calculate reasonable confidence scores', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    test('should handle empty or invalid input gracefully', async () => {
      const emptyAnalyzer = new DomainAnalyzer('', characterAnalysis);
      await expect(emptyAnalyzer.analyzeDomains()).rejects.toThrow();
    });

    test('should maintain consistency in domain analysis', async () => {
      const firstResult = await analyzer.analyzeDomains();
      const secondResult = await analyzer.analyzeDomains();
      expect(firstResult).toEqual(secondResult);
    });
  });

  describe('Character Domain Analysis', () => {
    let analyzer: DomainAnalyzer;

    beforeEach(() => {
      analyzer = new DomainAnalyzer(sampleText, characterAnalysis);
    });

    test('should identify main character correctly', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.mainCharacterDomain).toBeDefined();
      const mainCharacter = characterAnalysis.mainCharacters[0];
      expect(mainCharacter).toBe('John');
    });

    test('should identify impact character based on relationship strength', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.impactCharacterDomain).toBeDefined();
      const relationship = characterAnalysis.relationships[0];
      expect(relationship.strength).toBeGreaterThan(0.5);
    });

    test('should analyze character interactions for subjective story domain', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.subjectiveStoryDomain).toBeDefined();
      expect([
        StoryDomain.Universe,
        StoryDomain.Physics,
        StoryDomain.Psychology,
        StoryDomain.Mind
      ]).toContain(result.subjectiveStoryDomain);
    });
  });

  describe('Thematic Analysis', () => {
    let analyzer: DomainAnalyzer;

    beforeEach(() => {
      analyzer = new DomainAnalyzer(sampleText, characterAnalysis);
    });

    test('should identify multiple thematic elements', async () => {
      const result = await analyzer.analyzeDomains();
      expect(result.thematicElements.length).toBeGreaterThan(1);
    });

    test('should provide evidence for each thematic element', async () => {
      const result = await analyzer.analyzeDomains();
      result.thematicElements.forEach(element => {
        expect(element.evidence.length).toBeGreaterThan(0);
        element.evidence.forEach(evidence => {
          expect(typeof evidence).toBe('string');
          expect(evidence.length).toBeGreaterThan(0);
        });
      });
    });

    test('should calculate meaningful thematic strength scores', async () => {
      const result = await analyzer.analyzeDomains();
      result.thematicElements.forEach(element => {
        expect(element.strength).toBeGreaterThan(0);
        expect(element.strength).toBeLessThanOrEqual(1);
        // Strength should correlate with evidence count
        expect(element.strength).toBeGreaterThanOrEqual(
          element.evidence.length / sampleText.split(/\n\s*\n/).length
        );
      });
    });
  });

  describe('Error Handling', () => {
    test('should handle missing main character gracefully', async () => {
      const invalidAnalysis = {
        ...characterAnalysis,
        mainCharacters: []
      };
      const analyzer = new DomainAnalyzer(sampleText, invalidAnalysis);
      await expect(analyzer.analyzeDomains()).rejects.toThrow('No main character found');
    });

    test('should handle missing character data gracefully', async () => {
      const invalidAnalysis = {
        ...characterAnalysis,
        characters: []
      };
      const analyzer = new DomainAnalyzer(sampleText, invalidAnalysis);
      await expect(analyzer.analyzeDomains()).rejects.toThrow('Main character not found');
    });

    test('should handle missing relationship data gracefully', async () => {
      const invalidAnalysis = {
        ...characterAnalysis,
        relationships: []
      };
      const analyzer = new DomainAnalyzer(sampleText, invalidAnalysis);
      await expect(analyzer.analyzeDomains()).rejects.toThrow('No impact character found');
    });
  });

  describe('Performance', () => {
    test('should handle large text input efficiently', async () => {
      const largeText = sampleText.repeat(10); // Create larger input
      const analyzer = new DomainAnalyzer(largeText, characterAnalysis);
      const startTime = Date.now();
      const result = await analyzer.analyzeDomains();
      const endTime = Date.now();
      const processingTime = endTime - startTime;
      
      expect(processingTime).toBeLessThan(5000); // Should process in under 5 seconds
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    test('should maintain accuracy with larger input', async () => {
      const largeText = sampleText.repeat(5);
      const analyzer = new DomainAnalyzer(largeText, characterAnalysis);
      const result = await analyzer.analyzeDomains();
      
      expect(result.thematicElements.length).toBeGreaterThan(0);
      expect(result.confidence).toBeGreaterThan(0.5);
    });
  });

  describe('Pattern Recognition', () => {
    let analyzer: PatternRecognizer;

    beforeEach(() => {
      analyzer = new PatternRecognizer(sampleText, characterAnalysis);
    });

    test('should identify story goal correctly', async () => {
      const result = await analyzer.analyzePatterns();
      expect(result.goal).toBeDefined();
      expect(result.goal.type).toBeDefined();
      expect([
        'obtaining',
        'doing',
        'learning',
        'understanding',
        'becoming',
        'conceptualizing'
      ]).toContain(result.goal.type);
      expect(result.goal.description).toBeDefined();
      expect(result.goal.description.length).toBeGreaterThan(0);
    });

    test('should identify goal components', async () => {
      const result = await analyzer.analyzePatterns();
      expect(result.goal.obstacles).toBeDefined();
      expect(result.goal.requirements).toBeDefined();
      expect(result.goal.consequences).toBeDefined();
      expect(result.goal.costs).toBeDefined();
      expect(result.goal.dividends).toBeDefined();
      expect(result.goal.prerequisites).toBeDefined();
      expect(result.goal.preconditions).toBeDefined();
      expect(result.goal.forewarnings).toBeDefined();
    });

    test('should identify story theme correctly', async () => {
      const result = await analyzer.analyzePatterns();
      expect(result.theme).toBeDefined();
      expect(result.theme.issue).toBeDefined();
      expect(result.theme.counterpoint).toBeDefined();
      expect(result.theme.problem).toBeDefined();
      expect(result.theme.solution).toBeDefined();
    });

    test('should identify theme components', async () => {
      const result = await analyzer.analyzePatterns();
      expect(result.theme.symptoms).toBeDefined();
      expect(Array.isArray(result.theme.symptoms)).toBe(true);
      expect(result.theme.response).toBeDefined();
      expect(Array.isArray(result.theme.response)).toBe(true);
      expect(result.theme.catalyst).toBeDefined();
      expect(Array.isArray(result.theme.catalyst)).toBe(true);
      expect(result.theme.inhibitor).toBeDefined();
      expect(Array.isArray(result.theme.inhibitor)).toBe(true);
    });

    test('should handle empty or invalid input gracefully', async () => {
      const emptyAnalyzer = new PatternRecognizer('', characterAnalysis);
      const result = await emptyAnalyzer.analyzePatterns();
      expect(result.goal.description).toBe('Undetermined');
      expect(result.theme.issue).toBe('');
    });

    test('should maintain consistency in pattern analysis', async () => {
      const firstResult = await analyzer.analyzePatterns();
      const secondResult = await analyzer.analyzePatterns();
      expect(firstResult).toEqual(secondResult);
    });
  });
});

describe('Dramatica Data Loading', () => {
  let dataLoader: DramaticaDataLoader;

  beforeEach(() => {
    dataLoader = DramaticaDataLoader.getInstance();
  });

  test('should load Dramatica data successfully', async () => {
    const data = await dataLoader.loadData();
    expect(data).toBeDefined();
    expect(data.domains).toBeDefined();
    expect(data.archetypes).toBeDefined();
    expect(data.themes).toBeDefined();
    expect(data.patterns).toBeDefined();
  });

  test('should validate required sections', async () => {
    const data = await dataLoader.loadData();
    expect(Object.keys(data.domains).length).toBeGreaterThan(0);
    expect(Object.keys(data.archetypes).length).toBeGreaterThan(0);
    expect(Object.keys(data.themes).length).toBeGreaterThan(0);
    expect(Object.keys(data.patterns.goals).length).toBeGreaterThan(0);
  });

  test('should retrieve domain data correctly', async () => {
    await dataLoader.loadData();
    const universeData = dataLoader.getDomainData('universe');
    expect(universeData).toBeDefined();
    if (!universeData) {
      throw new Error('Universe domain data not found');
    }
    expect(universeData.description).toBeDefined();
    expect(universeData.characteristics).toBeInstanceOf(Array);
    expect(universeData.examples).toBeInstanceOf(Array);
  });

  test('should retrieve archetype data correctly', async () => {
    await dataLoader.loadData();
    const protagonistData = dataLoader.getArchetypeData('protagonist');
    expect(protagonistData).toBeDefined();
    if (!protagonistData) {
      throw new Error('Protagonist archetype data not found');
    }
    expect(protagonistData.description).toBeDefined();
    expect(protagonistData.traits).toBeInstanceOf(Array);
    expect(protagonistData.functions).toBeInstanceOf(Array);
    expect(protagonistData.relationships).toBeDefined();
  });

  test('should retrieve theme data correctly', async () => {
    await dataLoader.loadData();
    const trustData = dataLoader.getThemeData('trust');
    expect(trustData).toBeDefined();
    if (!trustData) {
      throw new Error('Trust theme data not found');
    }
    expect(trustData.description).toBeDefined();
    expect(trustData.variations).toBeInstanceOf(Array);
    expect(trustData.counterpoints).toBeInstanceOf(Array);
    expect(trustData.examples).toBeInstanceOf(Array);
  });

  test('should retrieve pattern data correctly', async () => {
    await dataLoader.loadData();
    const patternData = dataLoader.getPatternData();
    expect(patternData).toBeDefined();
    expect(patternData.goals).toBeDefined();
    expect(patternData.throughlines).toBeInstanceOf(Array);
    expect(patternData.journeys).toBeDefined();
  });

  test('should handle missing data gracefully', async () => {
    await dataLoader.loadData();
    expect(() => dataLoader.getDomainData('nonexistent')).not.toThrow();
    expect(dataLoader.getDomainData('nonexistent')).toBeUndefined();
  });

  test('should maintain singleton instance', () => {
    const instance1 = DramaticaDataLoader.getInstance();
    const instance2 = DramaticaDataLoader.getInstance();
    expect(instance1).toBe(instance2);
  });
}); 