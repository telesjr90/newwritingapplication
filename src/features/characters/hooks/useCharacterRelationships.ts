import { useCallback, useMemo } from 'react';
import { Character, CharacterRelationship } from '@/features/characters/types';
import { useCharacters } from '@/features/characters/hooks/useCharacters';

export const useCharacterRelationships = (characterId: string) => {
  const { characters, updateCharacterById } = useCharacters();

  const character = useMemo(() =>
    characters.find((c: Character) => c.id === characterId),
    [characters, characterId]
  );

  const relationships = useMemo(() =>
    character?.relationships || [],
    [character]
  );

  const addRelationship = useCallback((relationship: Omit<CharacterRelationship, 'characterId'>) => {
    if (!character) {return;}

    const newRelationship: CharacterRelationship = {
      ...relationship,
      characterId: relationship.characterId,
    };

    const updatedRelationships = [...relationships, newRelationship];
    updateCharacterById(characterId, { relationships: updatedRelationships });
  }, [character, relationships, characterId, updateCharacterById]);

  const updateRelationship = useCallback((targetCharacterId: string, updates: Partial<CharacterRelationship>) => {
    if (!character) {return;}

    const updatedRelationships = relationships.map(rel =>
      rel.characterId === targetCharacterId
        ? { ...rel, ...updates }
        : rel
    );

    updateCharacterById(characterId, { relationships: updatedRelationships });
  }, [character, relationships, characterId, updateCharacterById]);

  const removeRelationship = useCallback((targetCharacterId: string) => {
    if (!character) {return;}

    const updatedRelationships = relationships.filter(
      rel => rel.characterId !== targetCharacterId
    );

    updateCharacterById(characterId, { relationships: updatedRelationships });
  }, [character, relationships, characterId, updateCharacterById]);

  const getRelationship = useCallback((targetCharacterId: string) =>
    relationships.find(rel => rel.characterId === targetCharacterId),
    [relationships]
  );

  return {
    relationships,
    addRelationship,
    updateRelationship,
    removeRelationship,
    getRelationship,
  };
};
