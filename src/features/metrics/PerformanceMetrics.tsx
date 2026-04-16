import classNames from 'classnames';
import React, { useEffect, useState } from 'react';
import {
  performanceMetrics,
  PerformanceReport,
} from '@/features/analysis/components/services/performanceMetricsService';
import styles from 'PerformanceMetrics.module.scss';

interface PerformanceMetricsProps {
  refreshInterval?: number; // milliseconds
}

interface ViolationItem {
  metric: string;
  value: number;
  threshold: number;
  level: 'warning' | 'critical';
}

export const PerformanceMetrics = ({
  refreshInterval = 5000,
}: PerformanceMetricsProps): React.ReactElement => {
  const [report, setReport] = useState<PerformanceReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = () => {
      try {
        const newReport = performanceMetrics.generateReport();
        setReport(newReport);
        setError(null);
      } catch (err) {
        setError(
          `Error: ${
            err instanceof Error ? err.message : 'Failed to generate report'
          }`
        );
      }
    };

    // Initial fetch
    fetchReport();

    // Set up periodic refresh
    const intervalId = setInterval(fetchReport, refreshInterval);

    return () => {
      clearInterval(intervalId);
    };
  }, [refreshInterval]);

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading metrics...</div>
      </div>
    );
  }

  const formatValue = (value: number, unit: string): string => {
    if (unit === 'ms') {return `${value.toFixed(2)}ms`;}
    if (unit === '%') {return `${value.toFixed(1)}%`;}
    return value.toFixed(2);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Performance Metrics</h2>
      </div>

      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <h3>Health Score</h3>
          <div className={styles.metricValue}>
            {report.summary.healthScore}%
          </div>
          <div className={styles.metricLabel}>Overall System Health</div>
        </div>
        <div className={styles.metricCard}>
          <h3>Total Metrics</h3>
          <div className={styles.metricValue}>
            {report.summary.totalMetrics}
          </div>
          <div className={styles.metricLabel}>Monitored Metrics</div>
        </div>
        <div className={styles.metricCard}>
          <h3>Violations</h3>
          <div className={styles.metricValue}>
            {report.summary.violationsCount}
          </div>
          <div className={styles.metricLabel}>Threshold Violations</div>
        </div>
        <div className={styles.metricCard}>
          <h3>Processing Time</h3>
          <div className={styles.metricValue}>
            {formatValue(report.summary.averageProcessingTime, 'ms')}
          </div>
          <div className={styles.metricLabel}>Average Response Time</div>
        </div>
      </div>

      {report.thresholdViolations.length > 0 && (
        <div className={styles.violationsSection}>
          <h3>Threshold Violations</h3>
          <div className={styles.violationsList}>
            {report.thresholdViolations.map(
              (violation: ViolationItem, index: number) => (
                <div
                  key={`${violation.metric}-${index}`}
                  className={classNames(
                    styles.violationItem,
                    styles[violation.level]
                  )}
                >
                  <div className={styles.violationHeader}>
                    <span className={styles.violationMetric}>
                      {violation.metric}
                    </span>
                    <span
                      className={classNames(
                        styles.violationLevel,
                        styles[violation.level]
                      )}
                    >
                      {violation.level}
                    </span>
                  </div>
                  <div className={styles.violationDetails}>
                    Current value: {formatValue(violation.value, 'ms')}
                    <br />
                    Threshold: {formatValue(violation.threshold, 'ms')}
                  </div>
                  <div className={styles.recommendations}>
                    <h4>Recommendations</h4>
                    <ul>
                      <li>Review system logs for potential bottlenecks</li>
                      <li>Check resource utilization patterns</li>
                      <li>Consider scaling resources if pattern persists</li>
                    </ul>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      <div className={styles.metricsGrid}>
        {(Object.entries(report.averages) as [string, number][]).map(
          ([metric, value]) => (
            <div key={metric} className={styles.metricCard}>
              <h3>{metric}</h3>
              <div className={styles.metricValue}>
                {formatValue(value, metric.includes('Time') ? 'ms' : '%')}
              </div>
              <div className={styles.metricLabel}>
                {metric.split(/(?=[A-Z])/).join(' ')}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
