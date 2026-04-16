import React, { useState } from 'react';
import { useCharacterDetection } from '@/features/analysis/components/hooks/useCharacterDetection';
import { Character } from '@/features/analysis/components/types/analysis';
import styles from 'CharacterTraitEditor.module.scss';

interface CharacterTraitEditorProps {
  character: Character;
  onClose?: () => void;
}

const TRAIT_TYPES = [
  'personality',
  'physical',
  'emotional',
  'social',
  'intellectual',
  'moral',
];

export const CharacterTraitEditor: React.FC<CharacterTraitEditorProps> = ({
  character,
  onClose,
}) => {
  const { updateCharacterTraits } = useCharacterDetection();
  const [newTraitType, setNewTraitType] = useState('personality');
  const [newTraitValue, setNewTraitValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddTrait = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTraitValue.trim()) {
      setError('Please enter a trait value');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const updatedCharacter = {
        ...character,
        traits: [
          ...character.traits,
          {
            type: newTraitType,
            value: newTraitValue.trim(),
            confidence: 1.0, // Manual traits have full confidence
          },
        ],
      };

      await updateCharacterTraits(character.id, '');
      setNewTraitValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add trait');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveTrait = async (index: number) => {
    try {
      const updatedTraits = [...character.traits];
      updatedTraits.splice(index, 1);

      const updatedCharacter = {
        ...character,
        traits: updatedTraits,
      };

      await updateCharacterTraits(character.id, '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove trait');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Edit Traits: {character.name}</h3>
        {onClose && (
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        )}
      </div>

      <form onSubmit={handleAddTrait} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="trait-type">Type</label>
            <select
              id="trait-type"
              value={newTraitType}
              onChange={e => setNewTraitType(e.target.value)}
              disabled={isSubmitting}
            >
              {TRAIT_TYPES.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="trait-value">Value</label>
            <input
              id="trait-value"
              type="text"
              value={newTraitValue}
              onChange={e => setNewTraitValue(e.target.value)}
              placeholder="Enter trait value"
              disabled={isSubmitting}
            />
          </div>

          <button
            type="submit"
            className={styles.addButton}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Add Trait'}
          </button>
        </div>

        {error && <div className={styles.error}>{error}</div>}
      </form>

      <div className={styles.traitsList}>
        <h4>Current Traits</h4>
        {character.traits.length === 0 ? (
          <p className={styles.noTraits}>No traits added yet</p>
        ) : (
          <div className={styles.traitsGrid}>
            {character.traits.map((trait, index) => (
              <div key={index} className={styles.traitItem}>
                <div className={styles.traitContent}>
                  <span className={styles.traitType}>{trait.type}</span>
                  <span className={styles.traitValue}>{trait.value}</span>
                  <div className={styles.confidenceBar}>
                    <div
                      className={styles.confidenceLevel}
                      style={{ width: `${trait.confidence * 100}%` }}
                    />
                  </div>
                </div>
                <button
                  className={styles.removeButton}
                  onClick={() => handleRemoveTrait(index)}
                  title="Remove trait"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
