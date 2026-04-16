import React from 'react';
import { useAnalysis } from '@/features/analysis/hooks/useAnalysis';
import type { AnalysisProps } from '@/features/analysis/types';
import { AnalysisPresenter } from '@/features/analysis/components/Analysis/Analysis.presenter';

export const AnalysisContainer: React.FC<AnalysisProps> = (props) => {
  const {
    progress,
    results,
    error,
    services,
    settings,
    isAnalyzing,
    onAnalyze,
    onCancel,
    onUpdateSettings,
  } = useAnalysis(props);

  const handleServiceSelect = (serviceId: string) => {
    onUpdateSettings({ selectedService: serviceId });
  };

  const handleRetry = () => {
    onAnalyze();
  };

  return (
    <AnalysisPresenter
      {...props}
      progress={progress}
      results={results}
      error={error}
      services={services}
      onServiceSelect={handleServiceSelect}
      onRetry={handleRetry}
      onCancel={onCancel}
    />
  );
};
