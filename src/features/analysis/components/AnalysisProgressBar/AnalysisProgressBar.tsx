import React from 'react';
import type { AnalysisProgressBarProps } from '../../types/analysis.types';
import styles from './AnalysisProgressBar.module.scss';

export const AnalysisProgressBar: React.FC<AnalysisProgressBarProps> = ({ progress, onCancel }) => {
  return (
    <div className={styles.progressBar}>
      <div className={styles.info}>
        <div className={styles.stage}>
          {progress.stage.charAt(0).toUpperCase() + progress.stage.slice(1)}
        </div>
        <div className={styles.details}>{progress.details}</div>
        {onCancel && (
          <button className={styles.cancelButton} onClick={onCancel} title="Cancel Analysis">
            ✕
          </button>
        )}
      </div>
      <div className={styles.bar}>
        <div className={styles.progress} style={{ width: `${progress.overall}%` }} />
      </div>
    </div>
  );
};
