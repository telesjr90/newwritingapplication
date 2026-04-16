import classNames from 'classnames';
import React, { useState } from 'react';
import styles from '@/features/analysis/components/CharacterList.module.scss';

interface Character {
  id: string;
  name: string;
  mentions: number;
  traits: Array<{
    category: string;
    value: string;
    evidence: string;
  }>;
}

interface CharacterListProps {
  characters: Character[];
}

export const CharacterList: React.FC<CharacterListProps> = ({ characters }) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);

  return (
    <div className={styles.container}>
      {characters.map((character) => (
        <div
          key={character.id}
          className={classNames(styles.characterCard, {
            [styles.selected]: selectedCharacterId === character.id,
          })}
          onClick={() => setSelectedCharacterId(character.id)}
        >
          <div className={styles.characterHeader}>
            <h3 className={styles.characterName}>
              {character.name}
              <span className={styles.mentionCount}>
                ({character.mentions} mentions)
              </span>
            </h3>
          </div>

          {character.traits.length > 0 && (
            <>
              <h4 className={styles.sectionTitle}>Traits</h4>
              <div className={styles.traitsList}>
                {character.traits.map((trait, index) => (
                  <div
                    key={index}
                    className={styles.trait}
                    title={trait.evidence}
                  >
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
