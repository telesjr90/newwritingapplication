import React, { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DomainAnalysisContainer } from '../components/analysis/DomainAnalysisContainer';
import { useDomainAnalysis } from '../hooks/useDomainAnalysis';
import { useHistoricalMetrics } from '../hooks/useHistoricalMetrics';
import { useRelatedDomains } from '../hooks/useRelatedDomains';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';

export const DomainAnalysisPage = (): JSX.Element => {
  const { domainId } = useParams<{ domainId: string }>();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    domain,
    isLoading: isDomainLoading,
    error: domainError,
    refetch: refetchDomain
  } = useDomainAnalysis(domainId);

  const {
    relatedDomains,
    isLoading: isRelatedLoading,
    error: relatedError,
    refetch: refetchRelated
  } = useRelatedDomains(domainId);

  const {
    historicalMetrics,
    isLoading: isHistoricalLoading,
    error: historicalError,
    refetch: refetchHistorical
  } = useHistoricalMetrics(domainId);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchDomain(),
        refetchRelated(),
        refetchHistorical()
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetchDomain, refetchRelated, refetchHistorical]);

  const handleExport = useCallback(() => {
    // Export functionality to be implemented
    console.log('Export triggered');
  }, []);

  if (isDomainLoading || isRelatedLoading || isHistoricalLoading) {
    return <LoadingSpinner />;
  }

  if (domainError || relatedError || historicalError) {
    return (
      <ErrorMessage 
        message="Failed to load domain analysis data" 
        error={domainError || relatedError || historicalError} 
      />
    );
  }

  if (!domain) {
    return <ErrorMessage message="Domain not found" />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <DomainAnalysisContainer
        domain={domain}
        relatedDomains={relatedDomains || []}
        historicalMetrics={historicalMetrics || []}
        onRefresh={handleRefresh}
        onExport={handleExport}
        isLoading={isRefreshing}
      />
    </div>
  );
}; 