import { Box } from '@/design-system/atoms/layout/Box';
import { AnalysisResults } from '@/features/analysis/components/AnalysisResults';
import { AnalysisToolbar } from '@/features/analysis/components/AnalysisToolbar';
import { useAnalysisState } from '@/features/analysis/hooks/useAnalysisState';
import React from 'react';

export interface AnalysisPanelProps {
  documentId: string;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ documentId }) => {
  const { isAnalyzing, results, error } = useAnalysisState(documentId);

  return (
    <Box className="analysis-panel">
      <AnalysisToolbar />
      <AnalysisResults isLoading={isAnalyzing} results={results} error={error} />
    </Box>
  );
};
