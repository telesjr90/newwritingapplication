import React, { useMemo } from 'react';
import { logger } from '@/features/analysis/components/visualization/core/logging/logger';
import { performanceMonitor } from '@/features/analysis/components/visualization/core/monitoring/performance';
import type {
  Character,
  CharacterMetric,
} from '@/features/analysis/components/visualization/features/analysis/types/character';

interface CharacterMetricsProps {
  character: Character;
  metrics: CharacterMetric[];
  onMetricClick?: (metric: CharacterMetric) => void;
}

interface MetricGroup {
  title: string;
  metrics: CharacterMetric[];
}

export const CharacterMetrics: React.FC<CharacterMetricsProps> = ({
  character,
  metrics,
  onMetricClick,
}) => {
  const metricGroups = useMemo(() => {
    const startTime = performance.now();
    try {
      // Group metrics by category
      const groups = metrics.reduce<MetricGroup[]>((acc, metric) => {
        const group = acc.find(g => g.title === metric.category);
        if (group) {
          group.metrics.push(metric);
        } else {
          acc.push({
            title: metric.category,
            metrics: [metric],
          });
        }
        return acc;
      }, []);

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction(
        'CharacterMetrics',
        'groupMetrics',
        duration
      );
      return groups;
    } catch (error) {
      logger.error('Error grouping metrics:', { error });
      return [];
    }
  }, [metrics]);

  const getMetricColor = (value: number): string => {
    if (value >= 80) {return 'text-success';}
    if (value >= 60) {return 'text-info';}
    if (value >= 40) {return 'text-warning';}
    return 'text-error';
  };

  const renderMetricBar = (value: number) => (
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div
        className={`h-2 rounded-full ${getMetricColor(value)}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );

  return (
    <div className="character-metrics space-y-6 p-4">
      {/* Character Overview */}
      <div className="overview bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold mb-2">{character.name}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Type</p>
            <p className="font-medium">{character.type || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Importance</p>
            <p className="font-medium">{character.importance || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Metric Groups */}
      {metricGroups.map(group => (
        <div
          key={group.title}
          className="metric-group bg-white rounded-lg shadow p-4"
        >
          <h4 className="text-md font-semibold mb-4">{group.title}</h4>
          <div className="space-y-4">
            {group.metrics.map(metric => (
              <div
                key={metric.id}
                className="metric cursor-pointer hover:bg-gray-50 p-2 rounded"
                onClick={() => onMetricClick?.(metric)}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm">{metric.name}</span>
                  <span
                    className={`text-sm font-medium ${getMetricColor(
                      metric.value
                    )}`}
                  >
                    {metric.value}%
                  </span>
                </div>
                {renderMetricBar(metric.value)}
                {metric.description && (
                  <p className="text-xs text-gray-500 mt-1">
                    {metric.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Trends Section */}
      {character.trends && (
        <div className="trends bg-white rounded-lg shadow p-4">
          <h4 className="text-md font-semibold mb-4">Character Trends</h4>
          <div className="space-y-2">
            {Object.entries(character.trends).map(([trend, value]) => (
              <div key={trend} className="flex justify-between items-center">
                <span className="text-sm capitalize">
                  {trend.replace('_', ' ')}
                </span>
                <span
                  className={`text-sm font-medium ${getMetricColor(
                    value * 100
                  )}`}
                >
                  {(value * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
