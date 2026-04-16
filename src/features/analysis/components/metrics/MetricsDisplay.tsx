import { useMetricsCalculation } from '@/features/analysis/hooks/useMetricsCalculation';
import { MetricsDisplayProps } from '@/features/analysis/types/props';
import { AnalysisErrorBoundary } from '@/features/analysis/components/metrics/shared/AnalysisErrorBoundary';
import styles from '@/features/analysis/components/metrics/MetricsDisplay.module.css';

const MetricsContent = ({
  domains,
  selectedDomainId,
  isLoading,
  error,
}: MetricsDisplayProps): JSX.Element => {
  const {
    averageMetrics,
    selectedDomainMetrics,
    formatMetric,
    getMetricColor,
    isValidData,
  } = useMetricsCalculation({
    domains,
    selectedDomainId,
  });

  if (isLoading) {
    return (
      <div className={styles['metrics-display']} aria-busy="true">
        <h3>Domain Metrics</h3>
        <div className={styles['loading-state']}>Loading metrics...</div>
      </div>
    );
  }

  if (error) {
    throw error; // Let error boundary handle it
  }

  if (!isValidData) {
    return (
      <div className={styles['metrics-display']}>
        <h3>Domain Metrics</h3>
        <div className={styles['empty-state']}>
          No domains available for analysis
        </div>
      </div>
    );
  }

  return (
    <div className={styles['metrics-display']}>
      <h3>Domain Metrics</h3>
      <div className={styles['metrics-content']}>
        <div className={styles['metrics-section']}>
          <h4>Average Metrics</h4>
          <div className={styles['metric-grid']} role="list">
            {Object.entries(averageMetrics).map(([key, value]) => (
              <div key={key} className={styles['metric-item']} role="listitem">
                <span
                  className={styles['metric-label']}
                  id={`avg-${key}-label`}
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}:
                </span>
                <span
                  className={styles['metric-value']}
                  style={{
                    color: getMetricColor(
                      value,
                      key as keyof typeof averageMetrics
                    ),
                  }}
                  aria-labelledby={`avg-${key}-label`}
                >
                  {formatMetric(value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {selectedDomainMetrics && (
          <div className={styles['metrics-section']}>
            <h4>Selected Domain Metrics</h4>
            <div className={styles['metric-grid']} role="list">
              {Object.entries(selectedDomainMetrics).map(([key, value]) => (
                <div
                  key={key}
                  className={styles['metric-item']}
                  role="listitem"
                >
                  <span
                    className={styles['metric-label']}
                    id={`selected-${key}-label`}
                  >
                    {key.charAt(0).toUpperCase() + key.slice(1)}:
                  </span>
                  <span
                    className={styles['metric-value']}
                    style={{
                      color: getMetricColor(
                        value,
                        key as keyof typeof selectedDomainMetrics
                      ),
                    }}
                    aria-labelledby={`selected-${key}-label`}
                  >
                    {formatMetric(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const MetricsDisplay = (props: MetricsDisplayProps): JSX.Element => (
  <AnalysisErrorBoundary>
    <MetricsContent {...props} />
  </AnalysisErrorBoundary>
);
