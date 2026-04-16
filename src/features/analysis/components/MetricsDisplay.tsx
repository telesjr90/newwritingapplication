import React from 'react';
import { DomainMetrics, CognitiveMetrics } from '@/features/analysis/components/types/domain';

interface MetricsDisplayProps {
  domainMetrics: DomainMetrics;
  cognitiveMetrics: CognitiveMetrics;
  className?: string;
}

export const MetricsDisplay = ({
  domainMetrics,
  cognitiveMetrics,
  className = ''
}: MetricsDisplayProps): JSX.Element => {
  const getHealthScore = () => {
    const domainScore = (
      domainMetrics.stability * 0.3 +
      domainMetrics.cohesion * 0.3 +
      (1 - domainMetrics.coupling) * 0.2 +
      (1 - domainMetrics.complexity) * 0.2
    );

    const cognitiveScore = (
      cognitiveMetrics.clarity * 0.2 +
      cognitiveMetrics.consistency * 0.2 +
      cognitiveMetrics.adaptability * 0.2 +
      cognitiveMetrics.rationality * 0.2 +
      cognitiveMetrics.awareness * 0.2
    );

    return (domainScore * 0.6 + cognitiveScore * 0.4);
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.8) {return 'text-emerald-600 bg-emerald-50';}
    if (score >= 0.6) {return 'text-amber-600 bg-amber-50';}
    return 'text-rose-600 bg-rose-50';
  };

  const formatScore = (value: number) => `${Math.round(value * 100)}%`;
  const healthScore = getHealthScore();

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">System Health Overview</h3>
        <div className={`px-4 py-2 rounded-full ${getScoreColor(healthScore)}`}>
          <span className="text-sm font-semibold">
            Overall Health: {formatScore(healthScore)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-3">Domain Metrics</h4>
          <div className="space-y-3">
            <MetricRow 
              label="Stability"
              value={domainMetrics.stability}
              description="Resistance to change impact"
            />
            <MetricRow 
              label="Cohesion"
              value={domainMetrics.cohesion}
              description="Internal relationships strength"
            />
            <MetricRow 
              label="Coupling"
              value={1 - domainMetrics.coupling}
              description="External dependency level"
            />
            <MetricRow 
              label="Complexity"
              value={1 - domainMetrics.complexity}
              description="Code and structure simplicity"
            />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-3">Cognitive Metrics</h4>
          <div className="space-y-3">
            <MetricRow 
              label="Clarity"
              value={cognitiveMetrics.clarity}
              description="Clear understanding of concepts"
            />
            <MetricRow 
              label="Consistency"
              value={cognitiveMetrics.consistency}
              description="Logical coherence"
            />
            <MetricRow 
              label="Adaptability"
              value={cognitiveMetrics.adaptability}
              description="Ability to update beliefs"
            />
            <MetricRow 
              label="Rationality"
              value={cognitiveMetrics.rationality}
              description="Evidence-based reasoning"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

interface MetricRowProps {
  label: string;
  value: number;
  description: string;
}

const MetricRow = ({ label, value, description }: MetricRowProps) => {
  const getColor = (value: number) => {
    if (value >= 0.8) {return 'text-emerald-600';}
    if (value >= 0.6) {return 'text-amber-600';}
    return 'text-rose-600';
  };

  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-900">{label}</span>
          <span className={`text-sm font-semibold ${getColor(value)}`}>
            {Math.round(value * 100)}%
          </span>
        </div>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${getColor(value).replace('text', 'bg')}`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}; 
