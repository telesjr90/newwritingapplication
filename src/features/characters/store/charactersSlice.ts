import type {
    Character,
    CharacterArc,
    CharacterFilters,
    CharacterRelationship,
    CharacterState,
    CharacterUpdatePayload
} from '@/features/characters/types';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialFilters: CharacterFilters = {
  roles: ['protagonist', 'antagonist', 'supporting', 'minor'],
  searchQuery: '',
  sortBy: 'name',
  sortDirection: 'asc',
};

const initialState: CharacterState = {
  characters: [],
  selectedCharacterId: null,
  relationships: {},
  arcs: {},
  filters: initialFilters,
  loading: false,
  error: null,
};

export const charactersSlice = createSlice({
  name: 'characters',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setCharacters: (state, action: PayloadAction<Character[]>) => {
      state.characters = action.payload;
    },
    addCharacter: (state, action: PayloadAction<Character>) => {
      state.characters.push(action.payload);
    },
    updateCharacter: (state, action: PayloadAction<{ id: string; updates: CharacterUpdatePayload }>) => {
      const { id, updates } = action.payload;
      const character = state.characters.find(c => c.id === id);
      if (character) {
        Object.assign(character, updates);
      }
    },
    removeCharacter: (state, action: PayloadAction<string>) => {
      state.characters = state.characters.filter(c => c.id !== action.payload);
    },
    setSelectedCharacter: (state, action: PayloadAction<string | null>) => {
      state.selectedCharacterId = action.payload;
    },
    addRelationship: (state, action: PayloadAction<CharacterRelationship>) => {
      const relationship = action.payload;
      if (!state.relationships[relationship.sourceId]) {
        state.relationships[relationship.sourceId] = [];
      }
      state.relationships[relationship.sourceId].push(relationship);
    },
    updateRelationship: (state, action: PayloadAction<CharacterRelationship>) => {
      const relationship = action.payload;
      const relationships = state.relationships[relationship.sourceId];
      if (relationships) {
        const index = relationships.findIndex(r => r.id === relationship.id);
        if (index !== -1) {
          relationships[index] = relationship;
        }
      }
    },
    removeRelationship: (state, action: PayloadAction<{ sourceId: string; relationshipId: string }>) => {
      const { sourceId, relationshipId } = action.payload;
      const relationships = state.relationships[sourceId];
      if (relationships) {
        state.relationships[sourceId] = relationships.filter(r => r.id !== relationshipId);
      }
    },
    addCharacterArc: (state, action: PayloadAction<CharacterArc>) => {
      const arc = action.payload;
      if (!state.arcs[arc.characterId]) {
        state.arcs[arc.characterId] = [];
      }
      state.arcs[arc.characterId].push(arc);
    },
    updateCharacterArc: (state, action: PayloadAction<CharacterArc>) => {
      const arc = action.payload;
      const arcs = state.arcs[arc.characterId];
      if (arcs) {
        const index = arcs.findIndex(a => a.id === arc.id);
        if (index !== -1) {
          arcs[index] = arc;
        }
      }
    },
    removeCharacterArc: (state, action: PayloadAction<{ characterId: string; arcId: string }>) => {
      const { characterId, arcId } = action.payload;
      const arcs = state.arcs[characterId];
      if (arcs) {
        state.arcs[characterId] = arcs.filter(a => a.id !== arcId);
      }
    },
    updateFilters: (state, action: PayloadAction<Partial<CharacterFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
});

export const {
  setLoading,
  setError,
  setCharacters,
  addCharacter,
  updateCharacter,
  removeCharacter,
  setSelectedCharacter,
  addRelationship,
  updateRelationship,
  removeRelationship,
  addCharacterArc,
  updateCharacterArc,
  removeCharacterArc,
  updateFilters,
} = charactersSlice.actions;

export default charactersSlice.reducer;
