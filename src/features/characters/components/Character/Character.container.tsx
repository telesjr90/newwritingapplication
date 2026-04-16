import React from 'react';
import { useCharacter } from '@/features/characters/hooks/useCharacter';
import type { CharacterProps } from '@/features/characters/types';
import { CharacterPresenter } from '@/features/characters/components/Character/Character.presenter';

export const CharacterContainer: React.FC<CharacterProps> = (props) => {
  const {
    selectedCharacter,
    relationships,
    arcs,
    isLoading,
    error,
    onUpdateCharacter,
    onDeleteCharacter,
    onAddRelationship,
    onUpdateRelationship,
    onRemoveRelationship,
    onAddArc,
    onUpdateArc,
    onRemoveArc,
  } = useCharacter(props);

  const handleSave = (characterData: Partial<typeof selectedCharacter>) => {
    if (selectedCharacter) {
      onUpdateCharacter({ ...characterData, id: selectedCharacter.id });
    }
  };

  const handleDelete = () => {
    if (selectedCharacter) {
      onDeleteCharacter(selectedCharacter.id);
    }
  };

  return (
    <CharacterPresenter
      character={selectedCharacter}
      relationships={relationships}
      arcs={arcs}
      isLoading={isLoading}
      error={error}
      onSave={handleSave}
      onDelete={handleDelete}
      onAddRelationship={onAddRelationship}
      onUpdateRelationship={onUpdateRelationship}
      onRemoveRelationship={onRemoveRelationship}
      onAddArc={onAddArc}
      onUpdateArc={onUpdateArc}
      onRemoveArc={onRemoveArc}
    />
  );
};
