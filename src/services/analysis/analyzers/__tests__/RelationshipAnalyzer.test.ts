import type { ProcessedText } from '../../text/DramaticaProcessor';
import RelationshipAnalyzer from '../RelationshipAnalyzer';

describe('RelationshipAnalyzer', () => {
  let analyzer: RelationshipAnalyzer;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    analyzer = new RelationshipAnalyzer();
    mockProcessedText = {
      elements: {
        characters: [
          { text: 'Hero', context: 'A brave warrior seeking justice' },
          { text: 'Mentor', context: 'A wise guide who helps the hero' },
          { text: 'Villain', context: 'The antagonist opposing the hero' },
          { text: 'Ally', context: 'A loyal friend to the hero' },
        ],
        themes: [
          { text: 'loyalty', context: 'Theme of loyalty and trust' },
          { text: 'betrayal', context: 'Theme of betrayal and deception' },
        ],
        plotDynamics: [],
        storymind: [],
      },
      temporalFlow: {
        stages: [
          {
            text: 'The hero meets their mentor, who begins training them.',
            type: 'setup',
          },
          {
            text: 'The hero and ally work together to face challenges.',
            type: 'development',
          },
          {
            text: 'The villain confronts the hero in an intense battle.',
            type: 'crisis',
          },
          {
            text: 'The mentor sacrifices themselves to save the hero.',
            type: 'climax',
          },
          {
            text: 'The hero and ally defeat the villain together.',
            type: 'resolution',
          },
        ],
      },
    } as ProcessedText;
  });

  describe('relationship analysis', () => {
    it('should analyze relationships between characters', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      expect(result.relationships).toBeDefined();
      expect(result.relationships.length).toBeGreaterThan(0);

      // Check relationship structure
      const heroMentorRelation = result.relationships.find(
        r =>
          (r.source === 'Hero' && r.target === 'Mentor') ||
          (r.source === 'Mentor' && r.target === 'Hero')
      );
      expect(heroMentorRelation).toBeDefined();
      expect(heroMentorRelation?.type).toBe('mentor');
      expect(heroMentorRelation?.strength).toBeGreaterThan(0);
    });

    it('should identify different relationship types', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);
      const relationshipTypes = new Set(result.relationships.map(r => r.type));

      expect(relationshipTypes).toContain('mentor');
      expect(relationshipTypes).toContain('ally');
      expect(relationshipTypes).toContain('antagonist');
    });

    it('should calculate relationship metrics', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      result.relationships.forEach(relationship => {
        expect(relationship.metrics).toBeDefined();
        expect(relationship.metrics.intensity).toBeGreaterThanOrEqual(0);
        expect(relationship.metrics.duration).toBeGreaterThanOrEqual(0);
        expect(relationship.metrics.impact).toBeGreaterThanOrEqual(0);
        expect(relationship.metrics.reciprocity).toBeGreaterThanOrEqual(0);
        expect(relationship.metrics.stability).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('interaction analysis', () => {
    it('should analyze character interactions', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      result.relationships.forEach(relationship => {
        expect(relationship.interactions).toBeDefined();
        expect(Array.isArray(relationship.interactions)).toBe(true);

        relationship.interactions.forEach(interaction => {
          expect(interaction.context).toBeDefined();
          expect(interaction.type).toBeDefined();
          expect(interaction.intensity).toBeGreaterThanOrEqual(0);
          expect(interaction.sentiment).toBeDefined();
        });
      });
    });

    it('should track interaction progression', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);
      const heroVillainRelation = result.relationships.find(
        r =>
          (r.source === 'Hero' && r.target === 'Villain') ||
          (r.source === 'Villain' && r.target === 'Hero')
      );

      expect(heroVillainRelation?.interactions).toBeDefined();
      expect(heroVillainRelation?.interactions.length).toBeGreaterThan(0);

      // Interactions should be ordered by position
      const positions = heroVillainRelation!.interactions.map(i => i.position);
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
    });
  });

  describe('relationship dynamics', () => {
    it('should analyze relationship dynamics', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      result.relationships.forEach(relationship => {
        expect(relationship.dynamics).toBeDefined();
        expect(relationship.dynamics.powerBalance).toBeGreaterThanOrEqual(-1);
        expect(relationship.dynamics.powerBalance).toBeLessThanOrEqual(1);
        expect(relationship.dynamics.emotionalCharge).toBeGreaterThanOrEqual(0);
        expect(relationship.dynamics.conflictLevel).toBeGreaterThanOrEqual(0);
        expect(Array.isArray(relationship.dynamics.development)).toBe(true);
      });
    });

    it('should track relationship development', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      expect(result.development).toBeDefined();
      expect(result.development.stages).toHaveLength(mockProcessedText.temporalFlow.stages.length);
      expect(result.development.changes.length).toBeGreaterThan(0);

      result.development.changes.forEach(change => {
        expect(change.stage).toBeDefined();
        expect(change.relationships).toBeDefined();
        expect(change.type).toBeDefined();
        expect(change.magnitude).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('network analysis', () => {
    it('should calculate network metrics', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      expect(result.metrics).toBeDefined();
      expect(result.metrics.networkDensity).toBeGreaterThan(0);
      expect(result.metrics.averageStrength).toBeGreaterThan(0);
      expect(result.metrics.clusterCoefficient).toBeGreaterThanOrEqual(0);
      expect(result.metrics.centralCharacters).toBeDefined();
      expect(result.metrics.centralCharacters.length).toBeGreaterThan(0);
    });

    it('should identify character clusters', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);

      expect(result.clusters).toBeDefined();
      expect(result.clusters.length).toBeGreaterThan(0);

      result.clusters.forEach(cluster => {
        expect(cluster.characters).toBeDefined();
        expect(cluster.characters.length).toBeGreaterThan(0);
        expect(cluster.cohesion).toBeGreaterThanOrEqual(0);
        expect(cluster.cohesion).toBeLessThanOrEqual(1);
        expect(cluster.dominantDynamic).toBeDefined();
      });
    });
  });

  describe('edge cases', () => {
    it('should handle empty processed text', async () => {
      const emptyText = {
        elements: {
          characters: [],
          themes: [],
          plotDynamics: [],
          storymind: [],
        },
        temporalFlow: {
          stages: [],
        },
      } as ProcessedText;

      const result = await analyzer.analyzeRelationships(emptyText);
      expect(result.relationships).toHaveLength(0);
      expect(result.metrics.networkDensity).toBe(0);
      expect(result.clusters).toHaveLength(0);
    });

    it('should handle single character', async () => {
      const singleCharText = {
        elements: {
          characters: [{ text: 'Hero', context: 'A lone hero' }],
          themes: [],
          plotDynamics: [],
          storymind: [],
        },
        temporalFlow: {
          stages: [{ text: 'The hero stands alone', type: 'setup' }],
        },
      } as ProcessedText;

      const result = await analyzer.analyzeRelationships(singleCharText);
      expect(result.relationships).toHaveLength(0);
      expect(result.metrics.networkDensity).toBe(0);
    });

    it('should handle characters with no interactions', async () => {
      const noInteractionText = {
        elements: {
          characters: [
            { text: 'Character1', context: 'First character' },
            { text: 'Character2', context: 'Second character' },
          ],
          themes: [],
          plotDynamics: [],
          storymind: [],
        },
        temporalFlow: {
          stages: [
            { text: 'Character1 does something', type: 'setup' },
            { text: 'Character2 does something else', type: 'resolution' },
          ],
        },
      } as ProcessedText;

      const result = await analyzer.analyzeRelationships(noInteractionText);
      expect(result.relationships.length).toBe(0);
    });
  });

  describe('relationship patterns', () => {
    it('should identify mentor-student relationships', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);
      const mentorRelation = result.relationships.find(r => r.type === 'mentor');

      expect(mentorRelation).toBeDefined();
      expect(mentorRelation?.metrics.impact).toBeGreaterThan(0.5);
    });

    it('should identify antagonistic relationships', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);
      const antagonistRelation = result.relationships.find(r => r.type === 'antagonist');

      expect(antagonistRelation).toBeDefined();
      expect(antagonistRelation?.dynamics.conflictLevel).toBeGreaterThan(0.5);
    });

    it('should identify ally relationships', async () => {
      const result = await analyzer.analyzeRelationships(mockProcessedText);
      const allyRelation = result.relationships.find(r => r.type === 'ally');

      expect(allyRelation).toBeDefined();
      expect(allyRelation?.metrics.reciprocity).toBeGreaterThan(0.5);
    });
  });
});
