import React from 'react';
import { DomainAnalysisHeaderProps } from '../../types';
import styles from './styles.module.scss';

export const DomainAnalysisHeader: React.FC<DomainAnalysisHeaderProps> = ({
  domain,
  onRefresh,
  isLoading = false,
}) => {
  const getMetricColor = (value: number): string => {
    if (value >= 0.8) {
      return styles.success;
    }
    if (value >= 0.6) {
      return styles.warning;
    }
    return styles.error;
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div>
          <h1 className={styles.title}>{domain.name}</h1>
          <p className={styles.description}>{domain.description || 'No description available'}</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className={styles.refreshButton}
          aria-label={isLoading ? 'Refreshing analysis...' : 'Refresh analysis'}
        >
          {isLoading ? 'Refreshing...' : 'Refresh Analysis'}
        </button>
      </div>

      <div className={styles.metrics}>
        <div className={styles.metric}>
          <p className={styles.metricLabel}>Stability</p>
          <p className={`${styles.metricValue} ${getMetricColor(domain.metrics.stability)}`}>
            {(domain.metrics.stability * 100).toFixed(0)}%
          </p>
        </div>
        <div className={styles.metric}>
          <p className={styles.metricLabel}>Complexity</p>
          <p className={`${styles.metricValue} ${getMetricColor(1 - domain.metrics.complexity)}`}>
            {(domain.metrics.complexity * 100).toFixed(0)}%
          </p>
        </div>
        <div className={styles.metric}>
          <p className={styles.metricLabel}>Coverage</p>
          <p className={`${styles.metricValue} ${getMetricColor(domain.metrics.coverage)}`}>
            {(domain.metrics.coverage * 100).toFixed(0)}%
          </p>
        </div>
      </div>
    </div>
  );
};
