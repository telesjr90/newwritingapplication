import { CircularProgress } from '@mui/material';
import React from 'react';
import { useCharacterAnalysis } from '@/features/analysis/components/hooks/useCharacterAnalysis';
import styles from '@/features/analysis/components/CharacterAnalysisPanel.module.scss';
import { CharacterList } from '@/features/analysis/components/CharacterList';
import { CharacterRelationships } from '@/features/analysis/components/CharacterRelationships';

interface CharacterAnalysisPanelProps {
  documentId: string;
  content: string;
}

export const CharacterAnalysisPanel: React.FC<CharacterAnalysisPanelProps> = ({
  documentId,
  content,
}) => {
  const { characters, relationships, loading, error } = useCharacterAnalysis(documentId, content);

  if (error) {
    return (
      <div className={styles.error}>
        Error analyzing characters: {error.message}
      </div>
    );
  }

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Character Network</h2>
        <CharacterRelationships characters={characters} relationships={relationships} />
      </div>

      <div className={styles.card}>
        <h2 className={styles.title}>Character List</h2>
        <CharacterList characters={characters} />
      </div>
    </div>
  );
};
