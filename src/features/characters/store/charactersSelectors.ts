import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '@/store/types';
import { Character, CharacterFilters, CharacterState } from '@/features/characters/types';

const selectCharactersState = (state: RootState): CharacterState => state.characters;

export const selectAllCharacters = createSelector(
  selectCharactersState,
  (state: CharacterState): Character[] => state.characters
);

export const selectSelectedCharacterId = createSelector(
  selectCharactersState,
  (state: CharacterState): string | null => state.selectedCharacterId
);

export const selectSelectedCharacter = createSelector(
  selectAllCharacters,
  selectSelectedCharacterId,
  (characters: Character[], selectedId: string | null): Character | null =>
    selectedId ? characters.find(c => c.id === selectedId) || null : null
);

export const selectCharacterFilters = createSelector(
  selectCharactersState,
  (state: CharacterState): CharacterFilters => state.filters
);

export const selectFilteredCharacters = createSelector(
  selectAllCharacters,
  selectCharacterFilters,
  (characters: Character[], filters: CharacterFilters): Character[] => {
    let filtered = characters;

    // Filter by role
    if (filters.roles.length > 0) {
      filtered = filtered.filter(c => filters.roles.includes(c.role));
    }

    // Filter by search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
      );
    }

    // Sort characters
    filtered = [...filtered].sort((a, b) => {
      const aValue = filters.sortBy === 'name' ? a.name :
        filters.sortBy === 'role' ? a.role :
        filters.sortBy === 'created' ? a.createdAt :
        a.updatedAt;

      const bValue = filters.sortBy === 'name' ? b.name :
        filters.sortBy === 'role' ? b.role :
        filters.sortBy === 'created' ? b.createdAt :
        b.updatedAt;

      return filters.sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    });

    return filtered;
  }
);

export const selectCharacterRelationships = createSelector(
  selectCharactersState,
  (state: CharacterState) => state.relationships
);

export const selectCharacterArcs = createSelector(
  selectCharactersState,
  (state: CharacterState) => state.arcs
);

export const selectIsLoading = createSelector(
  selectCharactersState,
  (state: CharacterState): boolean => state.loading
);

export const selectError = createSelector(
  selectCharactersState,
  (state: CharacterState): string | null => state.error
);
