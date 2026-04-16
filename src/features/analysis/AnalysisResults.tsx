import { Box } from '@/design-system/atoms/layout/Box';
import React from 'react';
import { AnalysisResult } from '@/features/analysis/types';
import { AnalysisChart } from '@/features/analysis/components/AnalysisChart';
import { AnalysisTable } from '@/features/analysis/components/AnalysisTable';

export interface AnalysisResultsProps {
  isLoading: boolean;
  results: AnalysisResult[];
  error: string | null;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({
  isLoading,
  results,
  error
}) => {
  if (isLoading) {
    return <Box>Loading analysis results...</Box>;
  }

  if (error) {
    return <Box className="error">{error}</Box>;
  }

  if (!results.length) {
    return <Box>No analysis results available</Box>;
  }

  return (
    <Box className="analysis-results">
      <AnalysisChart data={results} />
      <AnalysisTable data={results} />
    </Box>
  );
};
