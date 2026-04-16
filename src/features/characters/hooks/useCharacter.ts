import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuidv4 } from 'uuid';
import {
    addCharacter,
    addCharacterArc,
    addRelationship,
    removeCharacter,
    removeCharacterArc,
    removeRelationship,
    selectCharacter,
    updateCharacter,
    updateCharacterArc,
    updateFilters,
    updateRelationship
} from '@/features/characters/store/charactersSlice';
import {
    selectCharacterArcs,
    selectCharacterFilters,
    selectCharacterRelationships,
    selectError,
    selectFilteredCharacters,
    selectIsLoading,
    selectSelectedCharacter,
} from '@/features/characters/store/selectors';
import type {
    Character,
    CharacterArc,
    CharacterFilters,
    CharacterProps,
    Relationship,
} from '@/features/characters/types';

export const useCharacter = (props?: CharacterProps) => {
  const dispatch = useDispatch();
  const selectedCharacter = useSelector(selectSelectedCharacter);
  const relationships = useSelector(
    props?.id ? (state) => selectCharacterRelationships(state, props.id) : () => []
  );
  const arcs = useSelector(
    props?.id ? (state) => selectCharacterArcs(state, props.id) : () => []
  );
  const filters = useSelector(selectCharacterFilters);
  const filteredCharacters = useSelector(selectFilteredCharacters);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);

  const handleCreateCharacter = useCallback((characterData: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const character: Character = {
      ...characterData,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };
    dispatch(addCharacter(character));
    props?.onSave?.(character);
    return character;
  }, [dispatch, props]);

  const handleUpdateCharacter = useCallback((characterData: Partial<Character> & { id: string }) => {
    const character = {
      ...selectedCharacter,
      ...characterData,
      updatedAt: new Date().toISOString(),
    } as Character;
    dispatch(updateCharacter(character));
    props?.onSave?.(character);
    return character;
  }, [dispatch, selectedCharacter, props]);

  const handleDeleteCharacter = useCallback((id: string) => {
    dispatch(removeCharacter(id));
    props?.onDelete?.(id);
  }, [dispatch, props]);

  const handleSelectCharacter = useCallback((id: string | null) => {
    dispatch(selectCharacter(id));
  }, [dispatch]);

  const handleAddRelationship = useCallback((relationshipData: Omit<Relationship, 'id'>) => {
    const relationship: Relationship = {
      ...relationshipData,
      id: uuidv4(),
    };
    dispatch(addRelationship(relationship));
    return relationship;
  }, [dispatch]);

  const handleUpdateRelationship = useCallback((relationship: Relationship) => {
    dispatch(updateRelationship(relationship));
  }, [dispatch]);

  const handleRemoveRelationship = useCallback((sourceId: string, relationshipId: string) => {
    dispatch(removeRelationship({ sourceId, relationshipId }));
  }, [dispatch]);

  const handleAddArc = useCallback((arcData: Omit<CharacterArc, 'id'>) => {
    const arc: CharacterArc = {
      ...arcData,
      id: uuidv4(),
    };
    dispatch(addCharacterArc(arc));
    return arc;
  }, [dispatch]);

  const handleUpdateArc = useCallback((arc: CharacterArc) => {
    dispatch(updateCharacterArc(arc));
  }, [dispatch]);

  const handleRemoveArc = useCallback((characterId: string, arcId: string) => {
    dispatch(removeCharacterArc({ characterId, arcId }));
  }, [dispatch]);

  const handleUpdateFilters = useCallback((newFilters: Partial<CharacterFilters>) => {
    dispatch(updateFilters(newFilters));
  }, [dispatch]);

  return {
    selectedCharacter,
    relationships,
    arcs,
    filters,
    filteredCharacters,
    isLoading,
    error,
    onCreateCharacter: handleCreateCharacter,
    onUpdateCharacter: handleUpdateCharacter,
    onDeleteCharacter: handleDeleteCharacter,
    onSelectCharacter: handleSelectCharacter,
    onAddRelationship: handleAddRelationship,
    onUpdateRelationship: handleUpdateRelationship,
    onRemoveRelationship: handleRemoveRelationship,
    onAddArc: handleAddArc,
    onUpdateArc: handleUpdateArc,
    onRemoveArc: handleRemoveArc,
    onUpdateFilters: handleUpdateFilters,
  };
};
