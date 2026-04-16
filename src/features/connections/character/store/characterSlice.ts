import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Character {
  id: string;
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting';
  description: string;
  traits: string[];
  relationships: Array<{
    characterId: string;
    type: string;
    description: string;
  }>;
  arcs: Array<{
    id: string;
    name: string;
    description: string;
    startChapter: number;
    endChapter: number;
  }>;
  metadata: {
    created: string;
    lastModified: string;
    notes: string;
  };
}

export interface CharacterState {
  characters: Record<string, Character>;
  activeCharacter: string | null;
  filters: {
    role: string[];
    searchTerm: string;
  };
  error: string | null;
}

const initialState: CharacterState = {
  characters: {},
  activeCharacter: null,
  filters: {
    role: [],
    searchTerm: '',
  },
  error: null,
};

export const characterSlice = createSlice({
  name: 'characters',
  initialState,
  reducers: {
    addCharacter: (state, action: PayloadAction<Character>) => {
      state.characters[action.payload.id] = action.payload;
    },
    updateCharacter: (state, action: PayloadAction<Partial<Character> & { id: string }>) => {
      const { id, ...updates } = action.payload;
      if (state.characters[id]) {
        state.characters[id] = {
          ...state.characters[id],
          ...updates,
          metadata: {
            ...state.characters[id].metadata,
            lastModified: new Date().toISOString(),
          },
        };
      }
    },
    deleteCharacter: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.characters[id];
      if (state.activeCharacter === id) {
        state.activeCharacter = null;
      }
    },
    setActiveCharacter: (state, action: PayloadAction<string | null>) => {
      state.activeCharacter = action.payload;
    },
    addRelationship: (state, action: PayloadAction<{
      characterId: string;
      relationship: Character['relationships'][0];
    }>) => {
      const { characterId, relationship } = action.payload;
      if (state.characters[characterId]) {
        state.characters[characterId].relationships.push(relationship);
      }
    },
    updateFilters: (state, action: PayloadAction<Partial<CharacterState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  addCharacter,
  updateCharacter,
  deleteCharacter,
  setActiveCharacter,
  addRelationship,
  updateFilters,
  setError,
} = characterSlice.actions;

export default characterSlice.reducer;
