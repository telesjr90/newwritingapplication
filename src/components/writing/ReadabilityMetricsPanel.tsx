import React from 'react';
import { WritingMetrics } from '@/components/writing/types/writing';

interface ReadabilityMetricsPanelProps {
  metrics?: WritingMetrics;
}

export const ReadabilityMetricsPanel: React.FC<ReadabilityMetricsPanelProps> = ({ metrics }) => {
  const defaultMetrics: WritingMetrics = {
    readabilityScore: 0,
    wordCount: 0,
    sentenceCount: 0,
    averageWordsPerSentence: 0,
    readingTime: 0,
    criteria: {
      sentenceComplexity: 0,
      wordVariety: 0,
      styleConsistency: 0,
      grammarAccuracy: 100,
    },
  };

  const currentMetrics = metrics || defaultMetrics;

  return (
    <div className="metrics-panel">
      <h2>Readability Metrics</h2>
      <div className="metrics-grid">
        <div className="metric">
          <label>Readability Score</label>
          <span>{currentMetrics.readabilityScore.toFixed(1)}</span>
        </div>
        <div className="metric">
          <label>Word Count</label>
          <span>{currentMetrics.wordCount}</span>
        </div>
        <div className="metric">
          <label>Sentence Count</label>
          <span>{currentMetrics.sentenceCount}</span>
        </div>
        <div className="metric">
          <label>Average Words per Sentence</label>
          <span>{currentMetrics.averageWordsPerSentence.toFixed(1)}</span>
        </div>
      </div>
      <div className="criteria-section">
        <h3>Writing Criteria</h3>
        <div className="criteria-grid">
          <div className="criterion">
            <label>Sentence Complexity</label>
            <div className="progress-bar">
              <div 
                className="progress" 
                style={{ 
                  width: `${currentMetrics.criteria.sentenceComplexity}%`,
                  backgroundColor: '#3b82f6'
                }}
              />
            </div>
          </div>
          <div className="criterion">
            <label>Word Variety</label>
            <div className="progress-bar">
              <div 
                className="progress" 
                style={{ 
                  width: `${currentMetrics.criteria.wordVariety}%`,
                  backgroundColor: '#10b981'
                }}
              />
            </div>
          </div>
          <div className="criterion">
            <label>Style Consistency</label>
            <div className="progress-bar">
              <div 
                className="progress" 
                style={{ 
                  width: `${currentMetrics.criteria.styleConsistency}%`,
                  backgroundColor: '#8b5cf6'
                }}
              />
            </div>
          </div>
          <div className="criterion">
            <label>Grammar Accuracy</label>
            <div className="progress-bar">
              <div 
                className="progress" 
                style={{ 
                  width: `${currentMetrics.criteria.grammarAccuracy}%`,
                  backgroundColor: '#f59e0b'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 
