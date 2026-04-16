import React from 'react';
import { Character } from '../../types';
import styles from './styles.module.scss';

interface CharacterDetailProps {
  character: Character;
}

export const CharacterDetail: React.FC<CharacterDetailProps> = ({ character }) => {
  return (
    <div className={styles.characterDetail}>
      <h2 className={styles.name}>{character.name}</h2>

      {character.role && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Role</h3>
          <p className={styles.sectionContent}>{character.role}</p>
        </div>
      )}

      {character.description && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Description</h3>
          <p className={styles.sectionContent}>{character.description}</p>
        </div>
      )}

      {character.traits && character.traits.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Traits</h3>
          <div className={styles.traits}>
            {character.traits.map((trait, index) => (
              <div key={index} className={styles.trait} title={trait.evidence}>
                <span className={styles.traitCategory}>{trait.category}:</span>
                <span className={styles.traitValue}>{trait.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {character.relationships && character.relationships.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Relationships</h3>
          <div className={styles.relationships}>
            {character.relationships.map((relationship, index) => (
              <div key={index} className={styles.relationship}>
                <h4 className={styles.relationshipName}>{relationship.character}</h4>
                <p className={styles.relationshipDescription}>{relationship.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {character.arcs && character.arcs.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Character Arcs</h3>
          <div className={styles.arcs}>
            {character.arcs.map((arc, index) => (
              <div key={index} className={styles.arc}>
                <h4 className={styles.arcName}>{arc.name}</h4>
                <p className={styles.arcDescription}>{arc.description}</p>
                <div className={styles.arcProgress}>
                  <div className={styles.progressBar} style={{ width: `${arc.progress * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
