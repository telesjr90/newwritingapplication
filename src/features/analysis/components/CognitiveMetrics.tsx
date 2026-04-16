import classNames from 'classnames';
import { CognitiveMetrics as CognitiveMetricsType } from '@/features/analysis/components/types/analysis';
import styles from 'CognitiveMetrics.module.scss';

interface CognitiveMetricsProps {
  metrics: CognitiveMetricsType;
  className?: string;
}

export const CognitiveMetrics = ({
  metrics,
  className = '',
}: CognitiveMetricsProps): JSX.Element => {
  const getMetricClass = (value: number) => {
    if (value >= 0.8) {return styles.high;}
    if (value >= 0.6) {return styles.medium;}
    return styles.low;
  };

  const formatMetric = (value: number) => `${Math.round(value * 100)}%`;

  const metrics_display = [
    {
      label: 'Clarity',
      value: metrics.clarity,
      description: 'Clear understanding and expression of concepts',
    },
    {
      label: 'Consistency',
      value: metrics.consistency,
      description: 'Logical coherence across beliefs and decisions',
    },
    {
      label: 'Adaptability',
      value: metrics.adaptability,
      description: 'Ability to update beliefs with new information',
    },
    {
      label: 'Rationality',
      value: metrics.rationality,
      description: 'Evidence-based reasoning and decision making',
    },
    {
      label: 'Awareness',
      value: metrics.awareness,
      description: 'Recognition of cognitive biases and limitations',
    },
  ];

  const calculateOverall = () => {
    return (
      metrics.clarity * 0.2 +
      metrics.consistency * 0.2 +
      metrics.adaptability * 0.2 +
      metrics.rationality * 0.2 +
      metrics.awareness * 0.2
    );
  };

  return (
    <div className={classNames(styles.container, className)}>
      <h3 className={styles.title}>Cognitive Health Metrics</h3>
      <div className={styles.metricsGrid}>
        {metrics_display.map(({ label, value, description }) => (
          <div key={label} className={styles.metricCard}>
            <div className={styles.metricInfo}>
              <div className={styles.metricHeader}>
                <span className={styles.metricLabel}>{label}</span>
                <span
                  className={classNames(
                    styles.metricValue,
                    getMetricClass(value)
                  )}
                >
                  {formatMetric(value)}
                </span>
              </div>
              <p className={styles.metricDescription}>{description}</p>
            </div>
            <div className={styles.progressBar}>
              <div
                className={classNames(
                  styles.progressFill,
                  getMetricClass(value)
                )}
                style={{ width: `${value * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className={styles.footer}>
        <div className={styles.overallMetric}>
          <span className={styles.overallLabel}>
            Overall Cognitive Health:{' '}
          </span>
          <span
            className={classNames(
              styles.metricValue,
              getMetricClass(calculateOverall())
            )}
          >
            {formatMetric(calculateOverall())}
          </span>
        </div>
      </div>
    </div>
  );
};
