import type { Character, Relationship } from '../../types';

export const createTestRelationship = (
    sourceId: string,
    targetId: string,
    type = 'ally',
    strength = 0.5
): Relationship => ({
    type,
    strength,
    description: `Test relationship between ${sourceId} and ${targetId}`,
    characterId: targetId
});

export const createCharacterWithRelationships = (
    id: string,
    relationships: Relationship[] = []
): Character => ({
    id,
    name: `Character ${id}`,
    type: 'protagonist',
    description: `Test character ${id}`,
    relationships,
    attributes: {
        strength: 0.5,
        intelligence: 0.5,
        charisma: 0.5
    },
    arc: {
        startingPoint: 'beginning',
        endingPoint: 'end',
        progression: []
    }
}); 