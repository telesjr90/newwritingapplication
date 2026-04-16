import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuidv4 } from 'uuid';
import {
    addCharacter,
    removeCharacter,
    setSelectedCharacter,
    updateCharacter,
} from '@/features/characters/store/charactersSlice';
import { Character, CharacterUpdatePayload } from '@/features/characters/types';

export const useCharacters = () => {
  const dispatch = useDispatch();
  const characters = useSelector((state: any) => state.characters.characters);
  const selectedCharacterId = useSelector((state: any) => state.characters.selectedCharacterId);
  const loading = useSelector((state: any) => state.characters.loading);
  const error = useSelector((state: any) => state.characters.error);

  const createCharacter = useCallback((characterData: Omit<Character, 'id'>) => {
    const newCharacter: Character = {
      id: uuidv4(),
      ...characterData,
    };
    dispatch(addCharacter(newCharacter));
    return newCharacter;
  }, [dispatch]);

  const updateCharacterById = useCallback((id: string, updates: CharacterUpdatePayload) => {
    dispatch(updateCharacter({ id, updates }));
  }, [dispatch]);

  const deleteCharacter = useCallback((id: string) => {
    dispatch(removeCharacter(id));
  }, [dispatch]);

  const selectCharacter = useCallback((id: string | null) => {
    dispatch(setSelectedCharacter(id));
  }, [dispatch]);

  const getCharacterById = useCallback((id: string) => {
    return characters.find((c: Character) => c.id === id) || null;
  }, [characters]);

  return {
    characters,
    selectedCharacterId,
    loading,
    error,
    createCharacter,
    updateCharacterById,
    deleteCharacter,
    selectCharacter,
    getCharacterById,
  };
};
