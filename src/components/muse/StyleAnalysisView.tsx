import React from 'react';
import { StyleAnalysis } from '@/components/muse/types/muse';

interface StyleAnalysisViewProps {
  analysis: StyleAnalysis | null;
}

export const StyleAnalysisView = ({ analysis }: StyleAnalysisViewProps): React.ReactElement => {
  if (!analysis) {
    return (
      <div className="style-analysis-empty">
        <p>No style analysis available</p>
      </div>
    );
  }

  const { tone, complexity, consistency, suggestions } = analysis;

  const renderMetric = (value: number) => {
    return (
      <div className="metric-bar">
        <div className="metric-fill" style={{ width: `${value * 100}%` }} />
        <span className="metric-value">{Math.round(value * 100)}%</span>
      </div>
    );
  };

  return (
    <div className="style-analysis">
      <section className="analysis-section">
        <h3>Tone Analysis</h3>
        <div className="metrics-group">
          <div className="metric">
            <label>Formal</label>
            {renderMetric(tone.formal)}
          </div>
          <div className="metric">
            <label>Emotional</label>
            {renderMetric(tone.emotional)}
          </div>
          <div className="metric">
            <label>Descriptive</label>
            {renderMetric(tone.descriptive)}
          </div>
        </div>
      </section>

      <section className="analysis-section">
        <h3>Complexity Analysis</h3>
        <div className="metrics-group">
          <div className="metric">
            <label>Vocabulary</label>
            {renderMetric(complexity.vocabulary)}
          </div>
          <div className="metric">
            <label>Sentence Structure</label>
            {renderMetric(complexity.sentence)}
          </div>
          <div className="metric">
            <label>Paragraph Structure</label>
            {renderMetric(complexity.paragraph)}
          </div>
        </div>
      </section>

      <section className="analysis-section">
        <h3>Consistency Analysis</h3>
        <div className="metrics-group">
          <div className="metric">
            <label>Voice</label>
            {renderMetric(consistency.voice)}
          </div>
          <div className="metric">
            <label>Tense</label>
            {renderMetric(consistency.tense)}
          </div>
          <div className="metric">
            <label>Style</label>
            {renderMetric(consistency.style)}
          </div>
        </div>
      </section>

      <section className="analysis-section">
        <h3>Suggestions</h3>
        <ul className="suggestions-list">
          {suggestions.map((suggestion: string, index: number) => (
            <li key={index} className="suggestion-item">
              {suggestion}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}; 
