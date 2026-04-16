import React from 'react';
import type { AnalysisResult } from 'src/types/analysis';

interface MetricsComponentProps {
  analysisResult: AnalysisResult | undefined;
}

export const MetricsComponent: React.FC<MetricsComponentProps> = ({ analysisResult }) => (
  <div>
    <h3>Analysis Metrics</h3>
    {analysisResult && (
      <ul>
        <li>Readability: {analysisResult.metrics.readability}</li>
        <li>Complexity: {analysisResult.metrics.complexity}</li>
        <li>Sentiment: {analysisResult.metrics.sentiment}</li>
        <li>Coherence: {analysisResult.metrics.coherence}</li>
      </ul>
    )}
  </div>
);
