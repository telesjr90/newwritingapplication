import React, { useCallback, useState } from 'react';
import { DomainAnalysisContainerProps, DomainType } from '../../types';
import { DomainAnalysisHeader } from '../DomainAnalysisHeader';
import { DomainAnalysisToolbar } from '../DomainAnalysisToolbar';
import { DomainMetricsChart } from '../DomainMetricsChart';
import { DomainRelationshipGraph } from '../DomainRelationshipGraph';
import styles from './styles.module.scss';

export const DomainAnalysisContainer: React.FC<DomainAnalysisContainerProps> = ({
  domain,
  relatedDomains,
  historicalMetrics,
  onRefresh,
  onExport,
  isLoading = false,
}) => {
  const [selectedTypes, setSelectedTypes] = useState<DomainType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [metricFilters, setMetricFilters] = useState<Record<string, { min: number; max: number }>>(
    {}
  );

  const handleTypeFilter = useCallback((types: DomainType[]) => {
    setSelectedTypes(types);
  }, []);

  const handleMetricFilter = useCallback((metric: string, min: number, max: number) => {
    setMetricFilters(prev => ({
      ...prev,
      [metric]: { min, max },
    }));
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const filteredDomains = relatedDomains.filter(d => {
    // Type filter
    if (selectedTypes.length && !selectedTypes.includes(d.type)) {
      return false;
    }

    // Search filter
    if (searchQuery && !d.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Metric filters
    for (const [metric, range] of Object.entries(metricFilters)) {
      const value = d.metrics[metric as keyof typeof d.metrics];
      if (value < range.min || value > range.max) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className={styles.container}>
      <DomainAnalysisHeader domain={domain} onRefresh={onRefresh} isLoading={isLoading} />

      <DomainAnalysisToolbar
        onTypeFilter={handleTypeFilter}
        onMetricFilter={handleMetricFilter}
        onSearch={handleSearch}
        onExport={onExport}
        selectedTypes={selectedTypes}
        isLoading={isLoading}
      />

      <div className={styles.grid}>
        <div className={styles.metricsCard}>
          <h3 className={styles.cardTitle}>Current Metrics</h3>
          <div className={styles.metricsGrid}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Stability</span>
              <span className={styles.metricValue}>
                {(domain.metrics.stability * 100).toFixed(0)}%
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Complexity</span>
              <span className={styles.metricValue}>
                {(domain.metrics.complexity * 100).toFixed(0)}%
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Coverage</span>
              <span className={styles.metricValue}>
                {(domain.metrics.coverage * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
        <DomainMetricsChart metrics={historicalMetrics} timeRange="month" />
      </div>

      <div className={styles.graphContainer}>
        <DomainRelationshipGraph
          domain={domain}
          relatedDomains={filteredDomains}
          width={1200}
          height={600}
        />
      </div>
    </div>
  );
};
