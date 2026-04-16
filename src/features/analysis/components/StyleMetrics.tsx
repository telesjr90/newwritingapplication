import React from 'react';

interface StyleMetricsProps {
  sentenceVariety: number;
  vocabularyRichness: number;
}

export const StyleMetrics: React.FC<StyleMetricsProps> = ({
  sentenceVariety,
  vocabularyRichness
}) => {
  const getStyleScore = (value: number, type: 'variety' | 'richness'): string => {
    if (type === 'variety') {
      if (value >= 0.5) {return 'Excellent';}
      if (value >= 0.3) {return 'Good';}
      if (value >= 0.2) {return 'Fair';}
      return 'Needs Improvement';
    } else {
      if (value >= 0.7) {return 'Excellent';}
      if (value >= 0.5) {return 'Good';}
      if (value >= 0.3) {return 'Fair';}
      return 'Needs Improvement';
    }
  };

  const getStyleColor = (score: string): string => {
    switch (score) {
      case 'Excellent':
        return '#4CAF50';
      case 'Good':
        return '#8BC34A';
      case 'Fair':
        return '#FFEB3B';
      default:
        return '#FF9800';
    }
  };

  const varietyScore = getStyleScore(sentenceVariety, 'variety');
  const richnessScore = getStyleScore(vocabularyRichness, 'richness');

  return (
    <div className="style-metrics">
      <h3>Writing Style</h3>

      <div className="metric-item">
        <div className="metric-header">
          <span>Sentence Variety</span>
          <span className="score" style={{ color: getStyleColor(varietyScore) }}>
            {varietyScore}
          </span>
        </div>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(100, sentenceVariety * 200)}%`,
              backgroundColor: getStyleColor(varietyScore)
            }}
          />
        </div>
        <div className="metric-description">
          {varietyScore === 'Excellent' ? (
            'Great mix of sentence lengths and structures!'
          ) : varietyScore === 'Good' ? (
            'Good variation in sentence structure.'
          ) : varietyScore === 'Fair' ? (
            'Consider varying your sentence lengths more.'
          ) : (
            'Try to mix up your sentence structures for better flow.'
          )}
        </div>
      </div>

      <div className="metric-item">
        <div className="metric-header">
          <span>Vocabulary Richness</span>
          <span className="score" style={{ color: getStyleColor(richnessScore) }}>
            {richnessScore}
          </span>
        </div>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(100, vocabularyRichness * 100)}%`,
              backgroundColor: getStyleColor(richnessScore)
            }}
          />
        </div>
        <div className="metric-description">
          {richnessScore === 'Excellent' ? (
            'Impressive vocabulary diversity!'
          ) : richnessScore === 'Good' ? (
            'Good use of varied vocabulary.'
          ) : richnessScore === 'Fair' ? (
            'Consider using more diverse word choices.'
          ) : (
            'Try to expand your vocabulary usage.'
          )}
        </div>
      </div>

      <div className="metric-info">
        <p>
          Sentence variety measures how well you mix up sentence lengths and structures.
          Vocabulary richness shows how diverse your word choices are.
          Both contribute to making your writing more engaging.
        </p>
      </div>
    </div>
  );
};
