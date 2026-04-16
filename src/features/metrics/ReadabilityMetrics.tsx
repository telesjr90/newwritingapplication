import React from 'react';

interface ReadabilityMetricsProps {
  fleschKincaid: number;
  gunningFog: number;
}

export const ReadabilityMetrics: React.FC<ReadabilityMetricsProps> = ({
  fleschKincaid,
  gunningFog
}) => {
  const getReadabilityLevel = (score: number): string => {
    if (score >= 90) {return 'Very Easy';}
    if (score >= 80) {return 'Easy';}
    if (score >= 70) {return 'Fairly Easy';}
    if (score >= 60) {return 'Standard';}
    if (score >= 50) {return 'Fairly Difficult';}
    if (score >= 30) {return 'Difficult';}
    return 'Very Difficult';
  };

  const getReadabilityColor = (score: number): string => {
    if (score >= 80) {return '#4CAF50';}
    if (score >= 60) {return '#8BC34A';}
    if (score >= 50) {return '#FFEB3B';}
    if (score >= 30) {return '#FF9800';}
    return '#F44336';
  };

  return (
    <div className="readability-metrics">
      <h3>Readability</h3>

      <div className="metric-item">
        <div className="metric-header">
          <span>Flesch-Kincaid Score</span>
          <span className="score" style={{ color: getReadabilityColor(fleschKincaid) }}>
            {Math.round(fleschKincaid)}
          </span>
        </div>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(100, Math.max(0, fleschKincaid))}%`,
              backgroundColor: getReadabilityColor(fleschKincaid)
            }}
          />
        </div>
        <div className="metric-label">
          {getReadabilityLevel(fleschKincaid)}
        </div>
      </div>

      <div className="metric-item">
        <div className="metric-header">
          <span>Gunning Fog Index</span>
          <span className="score" style={{ color: getReadabilityColor(100 - gunningFog * 10) }}>
            {Math.round(gunningFog * 10) / 10}
          </span>
        </div>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(100, Math.max(0, 100 - gunningFog * 10))}%`,
              backgroundColor: getReadabilityColor(100 - gunningFog * 10)
            }}
          />
        </div>
        <div className="metric-label">
          {gunningFog <= 6 ? 'Easy Reading' :
           gunningFog <= 8 ? 'Conversational' :
           gunningFog <= 10 ? 'Fairly Easy' :
           gunningFog <= 12 ? 'Ideal' :
           gunningFog <= 14 ? 'Fairly Difficult' :
           gunningFog <= 16 ? 'Difficult' : 'Very Difficult'}
        </div>
      </div>

      <div className="metric-info">
        <p>
          The Flesch-Kincaid score indicates how easy your text is to read.
          Higher scores mean easier reading. The Gunning Fog Index estimates
          the years of formal education needed to understand the text.
        </p>
      </div>
    </div>
  );
};
