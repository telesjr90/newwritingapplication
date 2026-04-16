import { analyzeCharacterRelationships } from '../characterAnalysis';
import { createCharacterWithRelationships, createTestRelationship } from '../../tests/utils/relationshipHelpers';

describe('characterAnalysis', () => {
    const char1 = createCharacterWithRelationships('char1', []);
    const char2 = createCharacterWithRelationships('char2', []);
    const char3 = createCharacterWithRelationships('char3', []);
    const char4 = createCharacterWithRelationships('char4', []);

    beforeEach(() => {
        // Reset relationships
        char1.relationships = [];
        char2.relationships = [];
        char3.relationships = [];
        char4.relationships = [];
    });

    it('identifies central characters', () => {
        // Create many relationships for char1
        char1.relationships = [
            createTestRelationship('char1', 'char2', 'ally', 0.8),
            createTestRelationship('char1', 'char3', 'ally', 0.7),
            createTestRelationship('char1', 'char4', 'ally', 0.9)
        ];

        char2.relationships = [createTestRelationship('char2', 'char3', 'ally', 0.6)];
        char3.relationships = [createTestRelationship('char3', 'char2', 'ally', 0.6)];

        const analysis = analyzeCharacterRelationships([char1, char2, char3, char4]);

        expect(analysis.centralCharacters).toContain(char1);
        expect(analysis.centralCharacters).not.toContain(char2);
    });

    it('identifies isolated characters', () => {
        char1.relationships = [createTestRelationship('char1', 'char2', 'ally', 0.8)];
        char2.relationships = [createTestRelationship('char2', 'char1', 'ally', 0.8)];
        // char3 and char4 have no relationships

        const analysis = analyzeCharacterRelationships([char1, char2, char3, char4]);

        expect(analysis.isolatedCharacters).toContain(char3);
        expect(analysis.isolatedCharacters).toContain(char4);
        expect(analysis.isolatedCharacters).not.toContain(char1);
    });

    it('identifies strongest and weakest relationships', () => {
        char1.relationships = [
            createTestRelationship('char1', 'char2', 'ally', 0.9),
            createTestRelationship('char1', 'char3', 'rival', 0.3)
        ];

        const analysis = analyzeCharacterRelationships([char1, char2, char3]);

        expect(analysis.strongestRelationships[0].relationship.strength).toBe(0.9);
        expect(analysis.weakestRelationships[0].relationship.strength).toBe(0.3);
    });

    it('calculates average relationship strength correctly', () => {
        char1.relationships = [
            createTestRelationship('char1', 'char2', 'ally', 0.8),
            createTestRelationship('char1', 'char3', 'ally', 0.6)
        ];

        const analysis = analyzeCharacterRelationships([char1, char2, char3]);

        expect(analysis.averageRelationshipStrength).toBe(0.7);
    });
}); 