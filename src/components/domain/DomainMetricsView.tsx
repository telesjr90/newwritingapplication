import React from 'react';
import { DomainMetrics } from '@/components/domain/types/domain';
import { 
  Network, 
  Link2, 
  Layers, 
  Shield, 
  CheckCircle 
} from 'lucide-react';

interface DomainMetricsViewProps {
  metrics: DomainMetrics;
}

export const DomainMetricsView: React.FC<DomainMetricsViewProps> = ({ metrics }) => {
  const metricsData = [
    {
      name: 'Domain Cohesion',
      value: metrics.cohesion,
      icon: <Network className="w-5 h-5" />,
      description: 'Measure of internal relationships strength',
      color: 'blue'
    },
    {
      name: 'Domain Coupling',
      value: metrics.coupling,
      icon: <Link2 className="w-5 h-5" />,
      description: 'Measure of external dependencies',
      color: 'green'
    },
    {
      name: 'Domain Complexity',
      value: metrics.complexity,
      icon: <Layers className="w-5 h-5" />,
      description: 'Overall system complexity score',
      color: 'yellow'
    },
    {
      name: 'Domain Stability',
      value: metrics.stability,
      icon: <Shield className="w-5 h-5" />,
      description: 'Resistance to changes',
      color: 'purple'
    },
    {
      name: 'Domain Coverage',
      value: metrics.coverage,
      icon: <CheckCircle className="w-5 h-5" />,
      description: 'Completeness of domain modeling',
      color: 'indigo'
    }
  ];

  const getMetricColor = (value: number) => {
    if (value >= 0.7) {return 'text-green-500';}
    if (value >= 0.4) {return 'text-yellow-500';}
    return 'text-red-500';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {metricsData.map((metric) => (
        <div
          key={metric.name}
          className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <div className={getMetricColor(metric.value)}>
              {metric.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">
                {metric.name}
              </h3>
              <p className="text-sm text-gray-500">
                {metric.description}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <div className="relative pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <span className={`text-xl font-semibold ${getMetricColor(metric.value)}`}>
                    {(metric.value * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <div className="overflow-hidden h-2 mt-2 text-xs flex rounded bg-gray-200">
                <div
                  style={{ width: `${metric.value * 100}%` }}
                  className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                    metric.value >= 0.7 ? 'bg-green-500' :
                    metric.value >= 0.4 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}; 
