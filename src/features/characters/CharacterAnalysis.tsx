import React, { useState } from 'react';
import { useCharacterDetection } from '@/features/analysis/components/hooks/useCharacterDetection';
import { Character } from '@/features/analysis/components/types/analysis';
import styles from 'CharacterAnalysis.module.scss';
import { CharacterDetail } from '@/features/analysis/components/CharacterDetail';
import { CharacterList } from '@/features/analysis/components/CharacterList';
import { CharacterRelationshipGraph } from '@/features/analysis/components/CharacterRelationshipGraph';

export const CharacterAnalysis: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null
  );
  const { characters, relationships } = useCharacterDetection();

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character);
  };

  return (
    <div className={styles.container}>
      <div
        className={`${styles.listContainer} ${
          selectedCharacter ? styles.withDetail : ''
        }`}
      >
        <CharacterList
          characters={characters}
          selectedCharacter={selectedCharacter}
          onCharacterSelect={handleCharacterSelect}
        />
      </div>

      {selectedCharacter && (
        <div className={styles.detailContainer}>
          <CharacterDetail character={selectedCharacter} />
        </div>
      )}

      <div className={styles.graphContainer}>
        <CharacterRelationshipGraph
          characters={characters}
          relationships={relationships}
          selectedCharacter={selectedCharacter}
          onCharacterSelect={handleCharacterSelect}
        />
      </div>
    </div>
  );
};
