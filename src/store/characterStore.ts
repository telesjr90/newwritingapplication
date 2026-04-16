import { create } from 'zustand';

interface Character {
  id: string;
  name: string;
  role: string;
  traits: string[];
  relationships: Array<{
    targetId: string;
    type: string;
    strength: number;
  }>;
}

interface CharacterStore {
  characters: Character[];
  selectedCharacterId: string | null;
  setSelectedCharacter: (id: string | null) => void;
  addCharacter: (character: Character) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  removeCharacter: (id: string) => void;
}

const useCharacterStore = create<CharacterStore>(set => ({
  characters: [],
  selectedCharacterId: null,
  setSelectedCharacter: id => set({ selectedCharacterId: id }),
  addCharacter: character =>
    set(state => ({
      characters: [...state.characters, character],
    })),
  updateCharacter: (id, updates) =>
    set(state => ({
      characters: state.characters.map(char =>
        char.id === id ? { ...char, ...updates } : char
      ),
    })),
  removeCharacter: id =>
    set(state => ({
      characters: state.characters.filter(char => char.id !== id),
      selectedCharacterId:
        state.selectedCharacterId === id ? null : state.selectedCharacterId,
    })),
}));

export default useCharacterStore;
