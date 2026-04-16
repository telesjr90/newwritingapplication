import React from 'react';
import { WritingMetrics } from '@/components/writing/types/writing';

interface WritingLevelIndicatorProps {
  metrics?: WritingMetrics;
}

export const WritingLevelIndicator: React.FC<WritingLevelIndicatorProps> = ({ metrics }) => {
  const getLevel = (score: number) => {
    if (score >= 90) {return { label: 'Expert', color: '#10b981' };}
    if (score >= 80) {return { label: 'Advanced', color: '#3b82f6' };}
    if (score >= 70) {return { label: 'Intermediate', color: '#8b5cf6' };}
    if (score >= 60) {return { label: 'Basic', color: '#f59e0b' };}
    return { label: 'Needs Improvement', color: '#ef4444' };
  };

  const score = metrics?.readabilityScore ?? 0;
  const level = getLevel(score);

  return (
    <div className="writing-level-indicator">
      <h2>Writing Level</h2>
      <div className="level-display">
        <div className="score-circle">
          <div 
            className="score-value"
            style={{ backgroundColor: level.color }}
          >
            {score.toFixed(1)}
          </div>
        </div>
        <div className="level-info">
          <span className="level-label">{level.label}</span>
          <div className="progress-bar">
            <div 
              className="progress"
              style={{ 
                width: `${score}%`,
                backgroundColor: level.color
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}; 
