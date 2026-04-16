import { useCallback, useMemo } from 'react';
import { Character, CharacterArc } from '@/features/characters/types';
import { useCharacters } from '@/features/characters/hooks/useCharacters';

export const useCharacterArcs = (characterId: string) => {
  const { characters, updateCharacterById } = useCharacters();

  const character = useMemo(() =>
    characters.find((c: Character) => c.id === characterId),
    [characters, characterId]
  );

  const arcs = useMemo(() =>
    character?.arc || [],
    [character]
  );

  const addArc = useCallback((arc: Omit<CharacterArc, 'timestamp'>) => {
    if (!character) {return;}

    const newArc: CharacterArc = {
      ...arc,
      timestamp: Date.now(),
    };

    const updatedArcs = [...arcs, newArc].sort((a, b) => a.timestamp - b.timestamp);
    updateCharacterById(characterId, { arc: updatedArcs });
  }, [character, arcs, characterId, updateCharacterById]);

  const updateArc = useCallback((timestamp: number, updates: Partial<CharacterArc>) => {
    if (!character) {return;}

    const updatedArcs = arcs.map(arc =>
      arc.timestamp === timestamp
        ? { ...arc, ...updates }
        : arc
    ).sort((a, b) => a.timestamp - b.timestamp);

    updateCharacterById(characterId, { arc: updatedArcs });
  }, [character, arcs, characterId, updateCharacterById]);

  const removeArc = useCallback((timestamp: number) => {
    if (!character) {return;}

    const updatedArcs = arcs.filter(arc => arc.timestamp !== timestamp);
    updateCharacterById(characterId, { arc: updatedArcs });
  }, [character, arcs, characterId, updateCharacterById]);

  const getArcAtTimestamp = useCallback((timestamp: number) =>
    arcs.find(arc => arc.timestamp === timestamp),
    [arcs]
  );

  const getArcsInRange = useCallback((startTime: number, endTime: number) =>
    arcs.filter(arc => arc.timestamp >= startTime && arc.timestamp <= endTime),
    [arcs]
  );

  return {
    arcs,
    addArc,
    updateArc,
    removeArc,
    getArcAtTimestamp,
    getArcsInRange,
  };
};
