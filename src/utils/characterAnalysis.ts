import type { Character, Relationship } from '@/utils/types';

export interface RelationshipAnalysis {
    centralCharacters: Character[];
    isolatedCharacters: Character[];
    strongestRelationships: Array<{
        source: Character;
        target: Character;
        relationship: Relationship;
    }>;
    weakestRelationships: Array<{
        source: Character;
        target: Character;
        relationship: Relationship;
    }>;
    averageRelationshipStrength: number;
}

export const analyzeCharacterRelationships = (characters: Character[]): RelationshipAnalysis => {
    // Calculate relationship counts for each character
    const relationshipCounts = new Map<string, number>();
    characters.forEach(char => {
        relationshipCounts.set(char.id, char.relationships.length);
    });

    // Find central and isolated characters
    const averageRelationships = Array.from(relationshipCounts.values())
        .reduce((sum, count) => sum + count, 0) / relationshipCounts.size;

    const centralCharacters = characters.filter(char => 
        relationshipCounts.get(char.id)! > averageRelationships
    );

    const isolatedCharacters = characters.filter(char => 
        relationshipCounts.get(char.id)! === 0
    );

    // Analyze relationship strengths
    const allRelationships = characters.flatMap(source => 
        source.relationships.map(rel => ({
            source,
            target: characters.find(c => c.id === rel.characterId)!,
            relationship: rel
        }))
    ).filter(rel => rel.target); // Filter out relationships where target character is not found

    // Sort by strength
    const sortedRelationships = [...allRelationships]
        .sort((a, b) => b.relationship.strength - a.relationship.strength);

    const strongestRelationships = sortedRelationships.slice(0, 3);
    const weakestRelationships = sortedRelationships.reverse().slice(0, 3);

    // Calculate average relationship strength
    const averageRelationshipStrength = allRelationships.length
        ? allRelationships.reduce((sum, rel) => sum + rel.relationship.strength, 0) / allRelationships.length
        : 0;

    return {
        centralCharacters,
        isolatedCharacters,
        strongestRelationships,
        weakestRelationships,
        averageRelationshipStrength
    };
}; 
