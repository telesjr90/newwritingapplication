import type { RootState } from '@/store/types';
import { createSelector } from '@reduxjs/toolkit';

export const selectCharactersState = (state: RootState) => state.characters;

export const selectAllCharacters = createSelector(
  selectCharactersState,
  (state) => Object.values(state.characters)
);

export const selectSelectedCharacterId = createSelector(
  selectCharactersState,
  (state) => state.selectedCharacterId
);

export const selectSelectedCharacter = createSelector(
  [selectCharactersState, selectSelectedCharacterId],
  (state, selectedId) => selectedId ? state.characters[selectedId] : null
);

export const selectCharacterRelationships = createSelector(
  [selectCharactersState, (_, characterId: string) => characterId],
  (state, characterId) => state.relationships[characterId] || []
);

export const selectCharacterArcs = createSelector(
  [selectCharactersState, (_, characterId: string) => characterId],
  (state, characterId) => state.arcs[characterId] || []
);

export const selectCharacterFilters = createSelector(
  selectCharactersState,
  (state) => state.filters
);

export const selectFilteredCharacters = createSelector(
  [selectAllCharacters, selectCharacterFilters],
  (characters, filters) => {
    let filtered = characters;

    // Filter by roles
    if (filters.roles.length > 0) {
      filtered = filtered.filter(char => filters.roles.includes(char.role));
    }

    // Filter by search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(char =>
        char.name.toLowerCase().includes(query) ||
        char.description.toLowerCase().includes(query)
      );
    }

    // Sort characters
    filtered = [...filtered].sort((a, b) => {
      const direction = filters.sortDirection === 'asc' ? 1 : -1;
      switch (filters.sortBy) {
        case 'name':
          return direction * a.name.localeCompare(b.name);
        case 'role':
          return direction * a.role.localeCompare(b.role);
        case 'created':
          return direction * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        case 'updated':
          return direction * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
        default:
          return 0;
      }
    });

    return filtered;
  }
);

export const selectIsLoading = createSelector(
  selectCharactersState,
  (state) => state.loading
);

export const selectError = createSelector(
  selectCharactersState,
  (state) => state.error
);
