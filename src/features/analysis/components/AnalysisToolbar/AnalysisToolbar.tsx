import React from 'react';
import type { AnalysisToolbarProps } from '@/features/analysis/types';
import styles from '@/features/analysis/components/AnalysisToolbar/AnalysisToolbar.module.scss';

export const AnalysisToolbar: React.FC<AnalysisToolbarProps> = ({
  selectedService,
  services,
  onServiceSelect,
  onAnalyze,
  isAnalyzing,
}) => {
  return (
    <div className={styles.toolbar}>
      <div className={styles.serviceSelector}>
        <label htmlFor="service-select">Analysis Service:</label>
        <select
          id="service-select"
          value={selectedService}
          onChange={(e) => onServiceSelect(e.target.value)}
          disabled={isAnalyzing}
        >
          {Object.entries(services).map(([id, status]) => (
            <option
              key={id}
              value={id}
              disabled={status.status !== 'ready'}
            >
              {id} {status.status !== 'ready' && `(${status.status})`}
            </option>
          ))}
        </select>
      </div>

      <button
        className={styles.analyzeButton}
        onClick={onAnalyze}
        disabled={isAnalyzing || !selectedService}
      >
        {isAnalyzing ? 'Analyzing...' : 'Start Analysis'}
      </button>
    </div>
  );
};
