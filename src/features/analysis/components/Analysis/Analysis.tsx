import React from 'react';
import { useAnalysis } from '../../hooks/useAnalysis';
import { AnalysisErrorBoundary } from '../AnalysisErrorBoundary';
import { AnalysisForm } from '../form/AnalysisForm';
import { AnalysisProgress } from '../progress/AnalysisProgress';
import { AnalysisResults } from '../results/AnalysisResults';

export const Analysis: React.FC = () => {
  const { status, progress, results, error, handleAnalyze, handleCancel } = useAnalysis();

  return (
    <AnalysisErrorBoundary>
      <div className="analysis-container">
        <AnalysisForm onSubmit={handleAnalyze} />
        {status === 'running' && <AnalysisProgress progress={progress} onCancel={handleCancel} />}
        {results && <AnalysisResults results={results} />}
      </div>
    </AnalysisErrorBoundary>
  );
};
