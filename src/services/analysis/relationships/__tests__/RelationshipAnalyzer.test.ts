import type { ProcessedText } from '../../text/DramaticaProcessor';
import RelationshipAnalyzer from '../RelationshipAnalyzer';

describe('RelationshipAnalyzer', () => {
  let analyzer: RelationshipAnalyzer;

  const mockProcessedText: ProcessedText = {
    elements: {
      characters: [
        {
          text: 'Hero',
          start: 10,
          end: 14,
          type: 'CHARACTER',
          context: 'The Hero confronts the Villain fiercely.',
          confidence: 1.0,
        },
        {
          text: 'Villain',
          start: 27,
          end: 34,
          type: 'CHARACTER',
          context: 'The Hero confronts the Villain fiercely.',
          confidence: 1.0,
        },
        {
          text: 'Mentor',
          start: 50,
          end: 56,
          type: 'CHARACTER',
          context: 'The Mentor guides the Hero wisely.',
          confidence: 1.0,
        },
      ],
      storymind: [],
      plotDynamics: [
        {
          text: 'confronts',
          start: 19,
          end: 28,
          type: 'PLOTDYNAMIC',
          context: 'The Hero confronts the Villain fiercely.',
          confidence: 0.8,
        },
      ],
      themes: [],
    },
    temporalFlow: {
      stages: [],
      progression: [],
    },
    metrics: {
      coherence: 0.8,
      tension: 0.7,
      pacing: 0.6,
    },
  };

  beforeEach(() => {
    analyzer = new RelationshipAnalyzer();
  });

  describe('relationship extraction', () => {
    it('should extract relationships between characters', () => {
      const result = analyzer.analyzeRelationships(mockProcessedText);

      expect(result.relationships).toHaveLength(3); // Hero-Villain, Hero-Mentor, Villain-Mentor
      expect(result.relationships).toContainEqual(
        expect.objectContaining({
          source: 'Hero',
          target: 'Villain',
          type: 'conflict',
        })
      );
    });

    it('should calculate relationship metrics', () => {
      const result = analyzer.analyzeRelationships(mockProcessedText);

      result.relationships.forEach(relationship => {
        expect(relationship.metrics).toEqual(
          expect.objectContaining({
            intensity: expect.any(Number),
            duration: expect.any(Number),
            impact: expect.any(Number),
          })
        );

        expect(relationship.metrics.intensity).toBeGreaterThan(0);
        expect(relationship.metrics.intensity).toBeLessThanOrEqual(1);
        expect(relationship.metrics.impact).toBeGreaterThan(0);
        expect(relationship.metrics.impact).toBeLessThanOrEqual(1);
      });
    });

    it('should identify relationship types based on interactions', () => {
      const customText: ProcessedText = {
        ...mockProcessedText,
        elements: {
          ...mockProcessedText.elements,
          characters: [
            {
              text: 'Friend1',
              start: 0,
              end: 7,
              type: 'CHARACTER',
              context: 'Friend1 helps Friend2 with their task.',
              confidence: 1.0,
            },
            {
              text: 'Friend2',
              start: 13,
              end: 20,
              type: 'CHARACTER',
              context: 'Friend1 helps Friend2 with their task.',
              confidence: 1.0,
            },
          ],
        },
      };

      const result = analyzer.analyzeRelationships(customText);
      expect(result.relationships[0].type).toBe('support');
    });
  });

  describe('throughline analysis', () => {
    it('should analyze all four throughlines', () => {
      const result = analyzer.analyzeRelationships(mockProcessedText);

      expect(result.throughlines).toHaveProperty('overall_story');
      expect(result.throughlines).toHaveProperty('main_character');
      expect(result.throughlines).toHaveProperty('impact_character');
      expect(result.throughlines).toHaveProperty('relationship_story');
    });

    it('should assign relationships to appropriate throughlines', () => {
      const result = analyzer.analyzeRelationships(mockProcessedText);

      // Check if conflict relationships are in overall story
      expect(result.throughlines.overall_story.relationships).toContainEqual(
        expect.objectContaining({
          source: 'Hero',
          target: 'Villain',
        })
      );

      // Check if mentorship relationships are in impact character
      expect(result.throughlines.impact_character.relationships).toContainEqual(
        expect.objectContaining({
          source: 'Hero',
          target: 'Mentor',
        })
      );
    });
  });

  describe('interaction analysis', () => {
    it('should detect interaction patterns', () => {
      const customText: ProcessedText = {
        ...mockProcessedText,
        elements: {
          ...mockProcessedText.elements,
          characters: [
            {
              text: 'Character1',
              start: 0,
              end: 10,
              type: 'CHARACTER',
              context: 'Character1 strongly disagrees with Character2.',
              confidence: 1.0,
            },
            {
              text: 'Character2',
              start: 35,
              end: 45,
              type: 'CHARACTER',
              context: 'Character1 strongly disagrees with Character2.',
              confidence: 1.0,
            },
          ],
        },
      };

      const result = analyzer.analyzeRelationships(customText);
      const interaction = result.relationships[0].interactions[0];

      expect(interaction.type).toBe('conflict');
      expect(interaction.intensity).toBeGreaterThan(0.8); // High intensity due to "strongly"
    });

    it('should calculate interaction intensity based on modifiers', () => {
      const testCases = [
        {
          context: 'Character1 very strongly opposes Character2',
          expectedIntensity: 1.0, // Capped at 1.0
        },
        {
          context: 'Character1 somewhat disagrees with Character2',
          expectedIntensity: 0.8, // Medium intensity
        },
        {
          context: 'Character1 slightly resists Character2',
          expectedIntensity: 0.4, // Low intensity
        },
      ];

      testCases.forEach(({ context, expectedIntensity }) => {
        const intensity = analyzer['calculateInteractionIntensity'](context, 'conflict');
        expect(intensity).toBeCloseTo(expectedIntensity, 1);
      });
    });
  });

  describe('metric calculations', () => {
    it('should calculate overall metrics', () => {
      const result = analyzer.analyzeRelationships(mockProcessedText);

      expect(result.metrics).toEqual({
        overall_connectivity: expect.any(Number),
        relationship_density: expect.any(Number),
        character_interdependence: expect.any(Number),
      });

      expect(result.metrics.overall_connectivity).toBeGreaterThan(0);
      expect(result.metrics.overall_connectivity).toBeLessThanOrEqual(1);
      expect(result.metrics.relationship_density).toBeGreaterThan(0);
      expect(result.metrics.relationship_density).toBeLessThanOrEqual(1);
      expect(result.metrics.character_interdependence).toBeGreaterThan(0);
      expect(result.metrics.character_interdependence).toBeLessThanOrEqual(1);
    });

    it('should handle empty or minimal relationships', () => {
      const emptyText: ProcessedText = {
        ...mockProcessedText,
        elements: {
          ...mockProcessedText.elements,
          characters: [],
        },
      };

      const result = analyzer.analyzeRelationships(emptyText);

      expect(result.relationships).toHaveLength(0);
      expect(result.metrics.overall_connectivity).toBe(0);
      expect(result.metrics.relationship_density).toBe(0);
      expect(result.metrics.character_interdependence).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('should handle characters with no interactions', () => {
      const noInteractionText: ProcessedText = {
        ...mockProcessedText,
        elements: {
          ...mockProcessedText.elements,
          characters: [
            {
              text: 'Char1',
              start: 0,
              end: 5,
              type: 'CHARACTER',
              context: 'Char1 walks alone.',
              confidence: 1.0,
            },
            {
              text: 'Char2',
              start: 20,
              end: 25,
              type: 'CHARACTER',
              context: 'Char2 sits quietly.',
              confidence: 1.0,
            },
          ],
        },
      };

      const result = analyzer.analyzeRelationships(noInteractionText);
      expect(result.relationships).toHaveLength(0);
    });

    it('should handle duplicate character mentions', () => {
      const duplicateText: ProcessedText = {
        ...mockProcessedText,
        elements: {
          ...mockProcessedText.elements,
          characters: [
            {
              text: 'Hero',
              start: 0,
              end: 4,
              type: 'CHARACTER',
              context: 'Hero fights Villain.',
              confidence: 1.0,
            },
            {
              text: 'Hero',
              start: 20,
              end: 24,
              type: 'CHARACTER',
              context: 'Hero helps Sidekick.',
              confidence: 1.0,
            },
            {
              text: 'Villain',
              start: 10,
              end: 17,
              type: 'CHARACTER',
              context: 'Hero fights Villain.',
              confidence: 1.0,
            },
          ],
        },
      };

      const result = analyzer.analyzeRelationships(duplicateText);
      const heroVillainRelationships = result.relationships.filter(
        r =>
          (r.source === 'Hero' && r.target === 'Villain') ||
          (r.source === 'Villain' && r.target === 'Hero')
      );

      expect(heroVillainRelationships).toHaveLength(1);
    });
  });
});
