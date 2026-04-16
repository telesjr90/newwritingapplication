import React from 'react';
import { Phase } from '@/features/visualization/components/progress/types/progress';

interface PhaseGaugeProps {
  phase: Phase;
}

export const PhaseGauge: React.FC<PhaseGaugeProps> = ({ phase }) => {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progress = (phase.progress / 100) * circumference;

  return (
    <div className="phase-gauge">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle
          className="gauge-background"
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#e6e6e6"
          strokeWidth="10"
        />
        <circle
          className="gauge-progress"
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#4CAF50"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="60" textAnchor="middle" dominantBaseline="middle">
          {`${Math.round(phase.progress)}%`}
        </text>
      </svg>
      <div className="gauge-label">{phase.name}</div>
    </div>
  );
}; 
