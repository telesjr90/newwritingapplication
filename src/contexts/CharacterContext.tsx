import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { CharacterNode, CharacterArc } from '../types/character';

interface CharacterContextType {
  characters: CharacterNode[];
  arcs: CharacterArc[];
  addCharacter: (character: CharacterNode, arc: CharacterArc) => void;
  updateCharacter: (characterId: string, character: CharacterNode, arc: CharacterArc) => void;
  deleteCharacter: (characterId: string) => void;
  getCharacterArc: (characterId: string) => CharacterArc | undefined;
}

const CharacterContext = createContext<CharacterContextType | undefined>(undefined);

interface CharacterProviderProps {
  children: ReactNode;
}

export function CharacterProvider({ children }: CharacterProviderProps): JSX.Element {
  const [characters, setCharacters] = useState<CharacterNode[]>([]);
  const [arcs, setArcs] = useState<CharacterArc[]>([]);

  const addCharacter = useCallback((character: CharacterNode, arc: CharacterArc): void => {
    setCharacters(prev => [...prev, character]);
    setArcs(prev => [...prev, arc]);
  }, []);

  const updateCharacter = useCallback((
    characterId: string,
    character: CharacterNode,
    arc: CharacterArc
  ): void => {
    setCharacters(prev => prev.map(c => c.id === characterId ? character : c));
    setArcs(prev => prev.map(a => a.characterId === characterId ? arc : a));
  }, []);

  const deleteCharacter = useCallback((characterId: string): void => {
    setCharacters(prev => prev.filter(c => c.id !== characterId));
    setArcs(prev => prev.filter(a => a.characterId !== characterId));
  }, []);

  const getCharacterArc = useCallback((characterId: string): CharacterArc | undefined => {
    return arcs.find(arc => arc.characterId === characterId);
  }, [arcs]);

  const value = {
    characters,
    arcs,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    getCharacterArc
  };

  return (
    <CharacterContext.Provider value={value}>
      {children}
    </CharacterContext.Provider>
  );
}

export function useCharacter(): CharacterContextType {
  const context = useContext(CharacterContext);
  if (context === undefined) {
    throw new Error('useCharacter must be used within a CharacterProvider');
  }
  return context;
} 