import React from 'react';
import type { Character, CharacterArc, Relationship } from '@/features/characters/types';
import { CharacterArcTimeline } from '@/features/characters/components/CharacterArcTimeline';
import { RelationshipGraph } from '@/features/characters/components/RelationshipGraph';
import styles from '@/features/characters/components/Character/Character.module.scss';

interface CharacterPresenterProps {
  character: Character | null;
  relationships: Relationship[];
  arcs: CharacterArc[];
  isLoading: boolean;
  error: string | null;
  onSave: (character: Partial<Character>) => void;
  onDelete: () => void;
  onAddRelationship: (relationship: Omit<Relationship, 'id'>) => void;
  onUpdateRelationship: (relationship: Relationship) => void;
  onRemoveRelationship: (sourceId: string, relationshipId: string) => void;
  onAddArc: (arc: Omit<CharacterArc, 'id'>) => void;
  onUpdateArc: (arc: CharacterArc) => void;
  onRemoveArc: (characterId: string, arcId: string) => void;
}

export const CharacterPresenter: React.FC<CharacterPresenterProps> = ({
  character,
  relationships,
  arcs,
  isLoading,
  error,
  onSave,
  onDelete,
  onAddRelationship,
  onUpdateRelationship,
  onRemoveRelationship,
  onAddArc,
  onUpdateArc,
  onRemoveArc,
}) => {
  if (isLoading) {
    return <div className={styles.loading}>Loading character...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!character) {
    return <div className={styles.empty}>No character selected</div>;
  }

  const handleFieldChange = (field: keyof Character, value: any) => {
    onSave({ [field]: value });
  };

  return (
    <div className={styles.character}>
      <div className={styles.header}>
        <h2>{character.name}</h2>
        <div className={styles.actions}>
          <button onClick={onDelete} className={styles.deleteButton}>
            Delete Character
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.details}>
          <div className={styles.field}>
            <label>Name:</label>
            <input
              type="text"
              value={character.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label>Role:</label>
            <select
              value={character.role}
              onChange={(e) => handleFieldChange('role', e.target.value)}
            >
              <option value="protagonist">Protagonist</option>
              <option value="antagonist">Antagonist</option>
              <option value="supporting">Supporting</option>
              <option value="minor">Minor</option>
            </select>
          </div>

          <div className={styles.field}>
            <label>Description:</label>
            <textarea
              value={character.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label>Background:</label>
            <textarea
              value={character.background}
              onChange={(e) => handleFieldChange('background', e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label>Notes:</label>
            <textarea
              value={character.notes}
              onChange={(e) => handleFieldChange('notes', e.target.value)}
            />
          </div>
        </div>

        <div className={styles.relationships}>
          <h3>Relationships</h3>
          <RelationshipGraph
            relationships={relationships}
            characters={[character]}
            onRelationshipClick={(rel) => onUpdateRelationship(rel)}
          />
        </div>

        <div className={styles.arcs}>
          <h3>Character Arcs</h3>
          <CharacterArcTimeline
            arcs={arcs}
            onArcClick={(arc) => onUpdateArc(arc)}
          />
        </div>
      </div>
    </div>
  );
};
