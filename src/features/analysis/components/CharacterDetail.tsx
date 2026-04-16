import React from 'react';
import { Character } from '@/features/analysis/components/types/analysis';
import styles from 'CharacterAnalysis.module.scss';

interface CharacterDetailProps {
  character: Character;
}

export const CharacterDetail: React.FC<CharacterDetailProps> = ({
  character,
}) => {
  return (
    <div className={styles.characterDetail}>
      <h2>{character.name}</h2>

      <div className={styles.section}>
        <h3>Role</h3>
        <p>{character.role}</p>
      </div>

      {character.description && (
        <div className={styles.section}>
          <h3>Description</h3>
          <p>{character.description}</p>
        </div>
      )}

      {character.traits && character.traits.length > 0 && (
        <div className={styles.section}>
          <h3>Traits</h3>
          <div className={styles.traits}>
            {character.traits.map((trait, index) => (
              <span key={index} className={styles.trait}>
                {trait}
              </span>
            ))}
          </div>
        </div>
      )}

      {character.relationships && character.relationships.length > 0 && (
        <div className={styles.section}>
          <h3>Relationships</h3>
          <div className={styles.relationships}>
            {character.relationships.map((relationship, index) => (
              <div key={index} className={styles.relationship}>
                <h4>{relationship.character}</h4>
                <p>{relationship.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {character.arcs && character.arcs.length > 0 && (
        <div className={styles.section}>
          <h3>Character Arcs</h3>
          <div className={styles.arcs}>
            {character.arcs.map((arc, index) => (
              <div key={index} className={styles.arc}>
                <h4>{arc.name}</h4>
                <p>{arc.description}</p>
                <div className={styles.arcProgress}>
                  <div
                    className={styles.progressBar}
                    style={{ width: `${arc.progress * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
