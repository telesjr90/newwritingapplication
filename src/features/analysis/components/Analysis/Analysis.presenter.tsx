import React from 'react';
import type { AnalysisPresenterProps } from '@/features/analysis/types';
import { AnalysisProgressBar } from '@/features/analysis/components/AnalysisProgressBar';
import { AnalysisResultsView } from '@/features/analysis/components/AnalysisResultsView';
import { AnalysisToolbar } from '@/features/analysis/components/AnalysisToolbar';
import styles from '@/features/analysis/components/Analysis/Analysis.module.scss';

export const AnalysisPresenter: React.FC<AnalysisPresenterProps> = ({
  content,
  progress,
  results,
  error,
  services,
  settings,
  onServiceSelect,
  onRetry,
  onCancel,
}) => {
  if (error) {
    return (
      <div className={styles.error}>
        <h3>Analysis Error</h3>
        <p>{error.message}</p>
        <button onClick={onRetry}>Retry Analysis</button>
      </div>
    );
  }

  return (
    <div className={styles.analysis}>
      <AnalysisToolbar
        selectedService={settings?.selectedService || ''}
        services={services}
        onServiceSelect={onServiceSelect}
        onAnalyze={onRetry}
        isAnalyzing={progress.stage !== 'idle'}
      />

      {progress.stage !== 'idle' && (
        <AnalysisProgressBar
          progress={progress}
          onCancel={onCancel}
        />
      )}

      {results && (
        <div className={styles.results}>
          {settings?.includedAnalyses.map((type) => (
            <AnalysisResultsView
              key={type}
              results={results}
              type={type}
            />
          ))}
        </div>
      )}
    </div>
  );
};
