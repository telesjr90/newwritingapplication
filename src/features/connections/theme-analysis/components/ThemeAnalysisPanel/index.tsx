import { useThemeAnalysis } from '@/hooks/useThemeAnalysis';
import { CircularProgress } from '@mui/material';
import React from 'react';
import { ThemeAnalysisPanelProps } from '../../types';
import { ThemeList } from '../ThemeList';
import { ThemeStrengthChart } from '../ThemeStrengthChart';
import styles from './styles.module.scss';

export const ThemeAnalysisPanel: React.FC<ThemeAnalysisPanelProps> = ({ documentId, content }) => {
  const { themes, loading, error } = useThemeAnalysis(documentId, content);

  if (error) {
    return (
      <div className={styles.error} data-testid="theme-analysis-panel-error">
        Error analyzing themes: {error.message}
      </div>
    );
  }

  if (loading) {
    return (
      <div className={styles.loadingContainer} data-testid="theme-analysis-panel-loading">
        <CircularProgress />
        <p>Analyzing themes...</p>
      </div>
    );
  }

  return (
    <div className={styles.container} data-testid="theme-analysis-panel">
      <div className={styles.chartSection}>
        <h2 className={styles.sectionTitle}>Theme Strength Over Time</h2>
        <ThemeStrengthChart themes={themes} />
      </div>

      <div className={styles.listSection}>
        <h2 className={styles.sectionTitle}>Theme Analysis</h2>
        <ThemeList themes={themes} onThemeClick={() => {}} selectedThemeId={undefined} />
      </div>
    </div>
  );
};
