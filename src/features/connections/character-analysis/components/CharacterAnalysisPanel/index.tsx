import { useCharacterAnalysis } from '@/hooks/useCharacterAnalysis';
import { CircularProgress } from '@mui/material';
import React, { useState } from 'react';
import { Character } from '../../types';
import { CharacterDetail } from '../CharacterDetail';
import { CharacterList } from '../CharacterList';
import { CharacterNetwork } from '../CharacterNetwork';
import { CharacterRelationships } from '../CharacterRelationships';
import { CharacterTimeline } from '../CharacterTimeline';
import styles from './styles.module.scss';

interface CharacterAnalysisPanelProps {
  documentId: string;
  content: string;
}

export const CharacterAnalysisPanel: React.FC<CharacterAnalysisPanelProps> = ({
  documentId,
  content,
}) => {
  const { characters, relationships, interactions, loading, error } = useCharacterAnalysis(
    documentId,
    content
  );
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [activeView, setActiveView] = useState<'network' | 'relationships' | 'timeline'>('network');

  if (error) {
    return <div className={styles.error}>Error analyzing characters: {error.message}</div>;
  }

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <CircularProgress />
        <p>Analyzing characters...</p>
      </div>
    );
  }

  const handleCharacterSelect = (characterId: string | null) => {
    setSelectedCharacter(characterId ? characters.find(c => c.id === characterId) || null : null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <CharacterList
          characters={characters}
          onCharacterSelect={handleCharacterSelect}
          selectedCharacterId={selectedCharacter?.id}
        />
      </div>

      <div className={styles.mainContent}>
        <div className={styles.viewControls}>
          <button
            className={`${styles.viewButton} ${activeView === 'network' ? styles.active : ''}`}
            onClick={() => setActiveView('network')}
          >
            Network View
          </button>
          <button
            className={`${styles.viewButton} ${
              activeView === 'relationships' ? styles.active : ''
            }`}
            onClick={() => setActiveView('relationships')}
          >
            Relationships
          </button>
          <button
            className={`${styles.viewButton} ${activeView === 'timeline' ? styles.active : ''}`}
            onClick={() => setActiveView('timeline')}
          >
            Timeline
          </button>
        </div>

        <div className={styles.viewContent}>
          {activeView === 'network' && (
            <CharacterNetwork
              data={{
                nodes: characters.map(c => ({ id: c.id, name: c.name, color: c.color })),
                links: relationships.map(r => ({
                  source: r.source,
                  target: r.target,
                  value: r.strength,
                })),
              }}
              onNodeClick={node => handleCharacterSelect(node.id)}
            />
          )}

          {activeView === 'relationships' && (
            <CharacterRelationships characters={characters} relationships={relationships} />
          )}

          {activeView === 'timeline' && (
            <CharacterTimeline
              characters={characters}
              interactions={interactions}
              showGroups={true}
            />
          )}
        </div>

        {selectedCharacter && (
          <div className={styles.detailPanel}>
            <CharacterDetail character={selectedCharacter} />
          </div>
        )}
      </div>
    </div>
  );
};
