import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AnalysisPipeline } from '@/features/analysis/components/AnalysisPipeline';
import React from 'react';

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AnalysisPipeline
        text="Sample text for analysis"
        onAnalysisComplete={results => console.log('Analysis complete:', results)}
        onAnalysisProgress={progress => console.log('Analysis progress:', progress)}
        onAnalysisError={error => console.error('Analysis error:', error)}
      />
    </ErrorBoundary>
  );
};

export default App;
