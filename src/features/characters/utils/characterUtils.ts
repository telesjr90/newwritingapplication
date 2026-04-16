import type { Character, CharacterArc, CharacterRole, Relationship } from '@/features/characters/types';

/**
 * Validates a character object
 */
export const validateCharacter = (character: Partial<Character>): boolean => {
  if (!character.name || character.name.trim().length === 0) {
    return false;
  }

  if (!character.role || !['protagonist', 'antagonist', 'supporting', 'minor'].includes(character.role)) {
    return false;
  }

  return true;
};

/**
 * Sorts characters based on sort criteria
 */
export const sortCharacters = (
  characters: Character[],
  sortBy: 'name' | 'role' | 'created' | 'updated',
  sortDirection: 'asc' | 'desc'
): Character[] => {
  return [...characters].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'role':
        comparison = a.role.localeCompare(b.role);
        break;
      case 'created':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case 'updated':
        comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        break;
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });
};

/**
 * Filters characters based on search query and roles
 */
export const filterCharacters = (
  characters: Character[],
  searchQuery: string,
  roles: CharacterRole[]
): Character[] => {
  return characters.filter(character => {
    const matchesSearch = searchQuery
      ? character.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        character.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true;

    const matchesRole = roles.length > 0 ? roles.includes(character.role) : true;

    return matchesSearch && matchesRole;
  });
};

/**
 * Gets all relationships for a specific character
 */
export const getCharacterRelationships = (
  relationships: Relationship[],
  characterId: string
): Relationship[] => {
  return relationships.filter(
    rel => rel.sourceId === characterId || rel.targetId === characterId
  );
};

/**
 * Gets all character arcs for a specific character
 */
export const getCharacterArcs = (
  arcs: CharacterArc[],
  characterId: string
): CharacterArc[] => {
  return arcs.filter(arc => arc.characterId === characterId);
};

/**
 * Calculates the completion percentage of a character arc
 */
export const calculateArcCompletion = (arc: CharacterArc): number => {
  if (arc.stages.length === 0) {return 0;}

  const completedStages = arc.stages.filter(stage => stage.completed).length;
  return (completedStages / arc.stages.length) * 100;
};
