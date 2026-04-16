import React from 'react';
import { Domain } from '@/features/analysis/components/types/domain';

interface DomainAnalysisHeaderProps {
  domain: Domain;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const DomainAnalysisHeader: React.FC<DomainAnalysisHeaderProps> = ({
  domain,
  onRefresh,
  isLoading = false
}) => {
  const getMetricColor = (value: number): string => {
    if (value >= 0.8) {return 'text-green-500';}
    if (value >= 0.6) {return 'text-yellow-500';}
    return 'text-red-500';
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{domain.name}</h1>
          <p className="text-gray-600">{domain.description || 'No description available'}</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? 'Refreshing...' : 'Refresh Analysis'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-gray-600">Stability</p>
          <p className={`text-xl font-bold ${getMetricColor(domain.metrics.stability)}`}>
            {(domain.metrics.stability * 100).toFixed(0)}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-gray-600">Complexity</p>
          <p className={`text-xl font-bold ${getMetricColor(1 - domain.metrics.complexity)}`}>
            {(domain.metrics.complexity * 100).toFixed(0)}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-gray-600">Coverage</p>
          <p className={`text-xl font-bold ${getMetricColor(domain.metrics.coverage)}`}>
            {(domain.metrics.coverage * 100).toFixed(0)}%
          </p>
        </div>
      </div>
    </div>
  );
}; 
