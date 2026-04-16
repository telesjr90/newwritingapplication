import React from 'react';
import type { AnalysisResultsViewProps } from '@/features/analysis/types';
import styles from '@/features/analysis/components/AnalysisResultsView/AnalysisResultsView.module.scss';

export const AnalysisResultsView: React.FC<AnalysisResultsViewProps> = ({
  results,
  type,
}) => {
  const renderContent = () => {
    switch (type) {
      case 'sentiment':
        return (
          <div className={styles.sentiment}>
            <h4>Sentiment Analysis</h4>
            <p>Coming soon...</p>
          </div>
        );
      case 'entities':
        return (
          <div className={styles.entities}>
            <h4>Entity Recognition</h4>
            <p>Coming soon...</p>
          </div>
        );
      case 'syntax':
        return (
          <div className={styles.syntax}>
            <h4>Syntax Analysis</h4>
            <p>Coming soon...</p>
          </div>
        );
      case 'topics':
        return (
          <div className={styles.topics}>
            <h4>Topic Analysis</h4>
            <p>Coming soon...</p>
          </div>
        );
      case 'readability':
        return (
          <div className={styles.readability}>
            <h4>Readability Metrics</h4>
            <p>Coming soon...</p>
          </div>
        );
      case 'style':
        return (
          <div className={styles.style}>
            <h4>Style Analysis</h4>
            <p>Coming soon...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.resultsView}>
      {renderContent()}
      <div className={styles.metrics}>
        <div className={styles.metric}>
          <span>Processing Time:</span>
          <span>{results.metrics.processingTime}ms</span>
        </div>
        <div className={styles.metric}>
          <span>Tokens:</span>
          <span>{results.metrics.tokenCount}</span>
        </div>
        <div className={styles.metric}>
          <span>Entities:</span>
          <span>{results.metrics.entityCount}</span>
        </div>
      </div>
    </div>
  );
};
