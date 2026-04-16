import classNames from 'classnames';
import React, { useState } from 'react';
import { Character } from '../../types';
import styles from './styles.module.scss';

interface CharacterListProps {
  characters: Character[];
  onCharacterSelect?: (characterId: string | null) => void;
  selectedCharacterId?: string | null;
}

export const CharacterList: React.FC<CharacterListProps> = ({
  characters,
  onCharacterSelect,
  selectedCharacterId: externalSelectedId,
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const selectedCharacterId = externalSelectedId ?? internalSelectedId;

  const handleCharacterClick = (characterId: string) => {
    const newSelectedId = selectedCharacterId === characterId ? null : characterId;
    setInternalSelectedId(newSelectedId);
    onCharacterSelect?.(newSelectedId);
  };

  return (
    <div className={styles.container}>
      {characters.map(character => (
        <div
          key={character.id}
          className={classNames(styles.characterCard, {
            [styles.selected]: selectedCharacterId === character.id,
          })}
          onClick={() => handleCharacterClick(character.id)}
        >
          <div className={styles.characterHeader}>
            <h3 className={styles.characterName}>
              {character.name}
              {character.mentions !== undefined && (
                <span className={styles.mentionCount}>({character.mentions} mentions)</span>
              )}
            </h3>
          </div>

          {character.traits && character.traits.length > 0 && (
            <>
              <h4 className={styles.sectionTitle}>Traits</h4>
              <div className={styles.traitsList}>
                {character.traits.map((trait, index) => (
                  <div key={index} className={styles.trait} title={trait.evidence}>
                    {trait.category}: {trait.value}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
};
