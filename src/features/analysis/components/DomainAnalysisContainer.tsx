import { useCallback, useState } from 'react';
import { Domain, DomainType } from '@/features/analysis/components/types/domain';
import styles from 'DomainAnalysisContainer.module.scss';
import { DomainAnalysisHeader } from '@/features/analysis/components/DomainAnalysisHeader';
import { DomainAnalysisToolbar } from '@/features/analysis/components/DomainAnalysisToolbar';
import { DomainMetricsCard } from '@/features/analysis/components/DomainMetricsCard';
import { DomainMetricsChart } from '@/features/analysis/components/DomainMetricsChart';
import { DomainRelationshipGraph } from '@/features/analysis/components/DomainRelationshipGraph';

interface DomainAnalysisContainerProps {
  domain: Domain;
  relatedDomains: Domain[];
  historicalMetrics: Domain['metrics'][];
  onRefresh: () => void;
  onExport: () => void;
  isLoading?: boolean;
}

export const DomainAnalysisContainer = ({
  domain,
  relatedDomains,
  historicalMetrics,
  onRefresh,
  onExport,
  isLoading = false,
}: DomainAnalysisContainerProps): JSX.Element => {
  const [selectedTypes, setSelectedTypes] = useState<DomainType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [metricFilters, setMetricFilters] = useState<
    Record<string, { min: number; max: number }>
  >({});

  const handleTypeFilter = useCallback((types: DomainType[]) => {
    setSelectedTypes(types);
  }, []);

  const handleMetricFilter = useCallback(
    (metric: string, min: number, max: number) => {
      setMetricFilters(prev => ({
        ...prev,
        [metric]: { min, max },
      }));
    },
    []
  );

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const filteredDomains = relatedDomains.filter(d => {
    // Type filter
    if (selectedTypes.length && !selectedTypes.includes(d.type)) {
      return false;
    }

    // Search filter
    if (
      searchQuery &&
      !d.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    // Metric filters
    for (const [metric, range] of Object.entries(metricFilters)) {
      const value = d.metrics[metric as keyof typeof d.metrics];
      if (
        value < (range as { min: number; max: number }).min ||
        value > (range as { min: number; max: number }).max
      ) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className={styles.container}>
      <DomainAnalysisHeader
        domain={domain}
        onRefresh={onRefresh}
        isLoading={isLoading}
      />

      <DomainAnalysisToolbar
        onTypeFilter={handleTypeFilter}
        onMetricFilter={handleMetricFilter}
        onSearch={handleSearch}
        onExport={onExport}
        selectedTypes={selectedTypes}
        isLoading={isLoading}
      />

      <div className={styles.grid}>
        <DomainMetricsCard
          metrics={domain.metrics}
          title="Current Metrics"
          showTrends={true}
        />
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
