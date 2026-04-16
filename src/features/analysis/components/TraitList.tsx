import React from 'react';
import { Trait } from '@/features/analysis/components/types/analysis';

interface TraitListProps {
  traits: Trait[];
}

export const TraitList: React.FC<TraitListProps> = ({ traits }) => {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) {return 'var(--success)';}
    if (confidence >= 0.7) {return 'var(--warning)';}
    return 'var(--error)';
  };

  return (
    <div className="trait-list">
      {traits.map(trait => (
        <div key={`${trait.type}-${trait.name}`} className="trait-item">
          <div className="trait-header">
            <h5>{trait.name.split('_').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ')}</h5>
            <div 
              className="confidence-indicator"
              style={{ backgroundColor: getConfidenceColor(trait.confidence) }}
            >
              {(trait.confidence * 100).toFixed(0)}%
            </div>
          </div>
          
          <div className="trait-value">
            <div 
              className="value-bar"
              style={{ width: `${trait.value * 100}%` }}
            />
            <span className="value-label">
              {(trait.value * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}; 
