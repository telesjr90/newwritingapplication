import { Character, Relationship } from '@/features/characters/types/character';
import { characterService } from '@/services/core/character';
import { useCallback, useEffect, useState } from 'react';

interface CharacterMappingState {
  characters: Character[];
  loading: boolean;
  error: string | null;
  selectedCharacterId: string | null;
  networkData: {
    nodes: Array<{ id: string; label: string }>;
    edges: Array<{ from: string; to: string; strength: number; type: string }>;
  } | null;
}

export function useCharacterMapping(): {
  characters: Character[];
  loading: boolean;
  error: string | null;
  selectedCharacterId: string | null;
  networkData: CharacterMappingState['networkData'];
  createCharacter: (character: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCharacter: (id: string, updates: Partial<Character>) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  createRelationship: (sourceId: string, relationship: Relationship) => Promise<void>;
  updateRelationship: (
    sourceId: string,
    targetId: string,
    updates: Partial<Relationship>
  ) => Promise<void>;
  deleteRelationship: (sourceId: string, targetId: string) => Promise<void>;
  selectCharacter: (id: string | null) => void;
  refreshData: () => Promise<void>;
} {
  const [state, setState] = useState<CharacterMappingState>({
    characters: [],
    loading: true,
    error: null,
    selectedCharacterId: null,
    networkData: null,
  });

  // Load initial data
  useEffect(() => {
    loadCharacters();
  }, []);

  // Load characters and network data
  const loadCharacters = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const characters = await characterService.getAllCharacters();
      const networkData = await characterService.getRelationshipNetwork();
      setState(prev => ({
        ...prev,
        characters,
        networkData,
        loading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      }));
    }
  }, []);

  // Create a new character
  const createCharacter = useCallback(
    async (character: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        await characterService.createCharacter(character);
        await loadCharacters();
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred',
        }));
      }
    },
    [loadCharacters]
  );

  // Update an existing character
  const updateCharacter = useCallback(
    async (id: string, updates: Partial<Character>) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        await characterService.updateCharacter(id, updates);
        await loadCharacters();
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred',
        }));
      }
    },
    [loadCharacters]
  );

  // Delete a character
  const deleteCharacter = useCallback(
    async (id: string) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        await characterService.deleteCharacter(id);
        await loadCharacters();
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred',
        }));
      }
    },
    [loadCharacters]
  );

  // Create a relationship between characters
  const createRelationship = useCallback(
    async (sourceId: string, relationship: Relationship) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        await characterService.createRelationship(sourceId, relationship);
        await loadCharacters();
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred',
        }));
      }
    },
    [loadCharacters]
  );

  // Update an existing relationship
  const updateRelationship = useCallback(
    async (sourceId: string, targetId: string, updates: Partial<Relationship>) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        await characterService.updateRelationship(sourceId, targetId, updates);
        await loadCharacters();
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred',
        }));
      }
    },
    [loadCharacters]
  );

  // Delete a relationship
  const deleteRelationship = useCallback(
    async (sourceId: string, targetId: string) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        await characterService.deleteRelationship(sourceId, targetId);
        await loadCharacters();
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred',
        }));
      }
    },
    [loadCharacters]
  );

  // Select a character
  const selectCharacter = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, selectedCharacterId: id }));
  }, []);

  return {
    ...state,
    createCharacter,
    updateCharacter,
    deleteCharacter,
    createRelationship,
    updateRelationship,
    deleteRelationship,
    selectCharacter,
    refreshData: loadCharacters,
  };
}
