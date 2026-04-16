import { useCognitiveMetrics } from '@/features/analysis/hooks/useCognitiveMetrics';
import { CognitiveMetricsProps } from '@/features/analysis/types/props';
import { AnalysisErrorBoundary } from '@/features/analysis/components/metrics/shared/AnalysisErrorBoundary';
import styles from '@/features/analysis/components/metrics/CognitiveMetrics.module.css';

const CognitiveMetricsContent = ({
  domains,
  processes,
  beliefs,
  isLoading,
  error,
}: CognitiveMetricsProps): JSX.Element => {
  const { metrics, formatMetric, getComplexityColor, isValidData } =
    useCognitiveMetrics({
      domains,
      processes,
      beliefs,
    });

  if (isLoading) {
    return (
      <div className={styles['cognitive-metrics']} aria-busy="true">
        <h3>Cognitive Complexity Analysis</h3>
        <div className={styles['loading-state']}>
          Analyzing cognitive complexity...
        </div>
      </div>
    );
  }

  if (error) {
    throw error; // Let error boundary handle it
  }

  if (!isValidData) {
    return (
      <div className={styles['cognitive-metrics']}>
        <h3>Cognitive Complexity Analysis</h3>
        <div className={styles['empty-state']}>
          Insufficient data for cognitive complexity analysis
        </div>
      </div>
    );
  }

  return (
    <div className={styles['cognitive-metrics']}>
      <h3>Cognitive Complexity Analysis</h3>
      <div className={styles['metrics-grid']} role="list">
        {[
          { name: 'Domain Complexity', value: metrics.domainComplexity },
          { name: 'Process Complexity', value: metrics.processComplexity },
          { name: 'Belief Complexity', value: metrics.beliefComplexity },
        ].map(({ name, value }) => (
          <div key={name} className={styles['metric-card']} role="listitem">
            <h4 id={`${name.toLowerCase().replace(' ', '-')}-label`}>{name}</h4>
            <div
              className={styles['metric-value']}
              style={{ color: getComplexityColor(value) }}
              aria-labelledby={`${name.toLowerCase().replace(' ', '-')}-label`}
            >
              {formatMetric(value)}
            </div>
          </div>
        ))}
        <div
          className={`${styles['metric-card']} ${styles.overall}`}
          role="listitem"
        >
          <h4 id="overall-complexity-label">Overall Complexity</h4>
          <div
            className={styles['metric-value']}
            style={{ color: getComplexityColor(metrics.overallComplexity) }}
            aria-labelledby="overall-complexity-label"
          >
            {formatMetric(metrics.overallComplexity)}
          </div>
        </div>
      </div>

      {metrics.recommendations.length > 0 && (
        <div className={styles.recommendations}>
          <h4 id="recommendations-label">Recommendations</h4>
          <ul aria-labelledby="recommendations-label" role="list">
            {metrics.recommendations.map((rec, index) => (
              <li key={index} role="listitem">
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export const CognitiveMetrics = (props: CognitiveMetricsProps): JSX.Element => (
  <AnalysisErrorBoundary>
    <CognitiveMetricsContent {...props} />
  </AnalysisErrorBoundary>
);
