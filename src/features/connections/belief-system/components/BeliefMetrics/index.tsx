import React from 'react';
import { BeliefMetricsProps } from '../../types';
import styles from './styles.module.scss';

export const BeliefMetrics: React.FC<BeliefMetricsProps> = ({ metrics, className }) => {
  const getMetricColor = (value: number): string => {
    if (value >= 0.8) {
      return styles.high;
    }
    if (value >= 0.6) {
      return styles.medium;
    }
    return styles.low;
  };

  const metricsList = [
    { key: 'coherence', label: 'Coherence', value: metrics.coherence },
    { key: 'stability', label: 'Stability', value: metrics.stability },
    { key: 'impact', label: 'Impact', value: metrics.impact },
    { key: 'evidence', label: 'Evidence', value: metrics.evidence },
    { key: 'confidence', label: 'Confidence', value: metrics.confidence },
  ];

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <h3 className={styles.title}>Belief System Metrics</h3>

      <div className={styles.metrics}>
        {metricsList.map(metric => (
          <div key={metric.key} className={styles.metric}>
            <div className={styles.metricHeader}>
              <span className={styles.metricLabel}>{metric.label}</span>
              <span className={`${styles.metricValue} ${getMetricColor(metric.value)}`}>
                {(metric.value * 100).toFixed(1)}%
              </span>
            </div>

            <div className={styles.progressBar}>
              <div
                className={`${styles.progressFill} ${getMetricColor(metric.value)}`}
                style={{ width: `${metric.value * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.summary}>
        <h4 className={styles.summaryTitle}>System Health</h4>
        <p className={styles.summaryText}>
          {metrics.coherence >= 0.8 && metrics.stability >= 0.8
            ? 'Belief system is healthy and well-structured.'
            : metrics.coherence >= 0.6 && metrics.stability >= 0.6
            ? 'Belief system shows moderate health with room for improvement.'
            : 'Belief system needs attention and restructuring.'}
        </p>
      </div>
    </div>
  );
};
