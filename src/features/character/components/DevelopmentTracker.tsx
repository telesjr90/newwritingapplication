import { Chart, ChartConfiguration } from 'chart.js/auto';
import React, { useEffect, useRef } from 'react';
import { AnalysisResult, CharacterArc } from '../services/characterAnalysis.js';

interface DevelopmentTrackerProps {
  characterArcs: AnalysisResult;
  selectedCharacterId?: string;
  onPointSelect?: (characterId: string, pointIndex: number) => void;
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
}

interface DevelopmentMetric {
  label: string;
  value: number;
  previousValue: number;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

export const DevelopmentTracker: React.FC<DevelopmentTrackerProps> = ({
  characterArcs,
  selectedCharacterId,
  onPointSelect,
  width = 800,
  height = 400,
  theme = 'light',
}) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart>();

  // Calculate development metrics
  const metrics = calculateDevelopmentMetrics(characterArcs, selectedCharacterId);

  useEffect(() => {
    if (!chartRef.current) {
      return;
    }

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Create new chart
    const data = prepareChartData(characterArcs, selectedCharacterId);
    const config = createChartConfig(data, theme);
    chartInstance.current = new Chart(chartRef.current, config);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [characterArcs, selectedCharacterId, theme]);

  return (
    <div className="space-y-6">
      {/* Metrics Overview */}
      <div className="grid grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} metric={metric} theme={theme} />
        ))}
      </div>

      {/* Development Timeline */}
      {selectedCharacterId && (
        <DevelopmentTimeline
          arc={characterArcs.arcs.get(selectedCharacterId)!}
          theme={theme}
          onPointSelect={onPointSelect}
        />
      )}

      {/* Development Chart */}
      <div
        className="bg-white dark:bg-gray-800 rounded-lg p-4"
        style={{ width, height: height - 200 }}
      >
        <canvas ref={chartRef} />
      </div>
    </div>
  );
};

interface MetricCardProps {
  metric: DevelopmentMetric;
  theme: 'light' | 'dark';
}

const MetricCard: React.FC<MetricCardProps> = ({ metric, theme }) => (
  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
    <div className="flex justify-between items-start">
      <div>
        <h4 className="text-sm text-gray-600 dark:text-gray-400">{metric.label}</h4>
        <p className="text-2xl font-semibold" style={{ color: metric.color }}>
          {(metric.value * 100).toFixed(1)}%
        </p>
      </div>
      <span
        className={`text-sm ${
          metric.trend === 'up'
            ? 'text-green-500'
            : metric.trend === 'down'
            ? 'text-red-500'
            : 'text-gray-500'
        }`}
      >
        {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}{' '}
        {Math.abs(metric.value - metric.previousValue) * 100}%
      </span>
    </div>
  </div>
);

interface DevelopmentTimelineProps {
  arc: CharacterArc;
  theme: 'light' | 'dark';
  onPointSelect?: (characterId: string, pointIndex: number) => void;
}

const DevelopmentTimeline: React.FC<DevelopmentTimelineProps> = ({ arc, theme, onPointSelect }) => (
  <div className="relative">
    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
    <div className="space-y-6 pl-12">
      {arc.points.map((point, index) => (
        <div
          key={index}
          className="relative cursor-pointer"
          onClick={() => onPointSelect?.(arc.characterId, index)}
        >
          <div
            className={`absolute left-0 w-3 h-3 rounded-full border-2 ${getPointTypeColor(
              point.type,
              theme
            )}`}
            style={{ transform: 'translate(-1.25rem, 0.5rem)' }}
          />
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                  {point.type}
                </h4>
                <p className="text-gray-600 dark:text-gray-400">{point.description}</p>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Growth: {(point.growth * 100).toFixed(1)}%
              </div>
            </div>
            {point.dramaticaElements.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {point.dramaticaElements.map((element, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                  >
                    {element}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

function prepareChartData(characterArcs: AnalysisResult, selectedCharacterId?: string) {
  const datasets = [];
  const labels = [];

  // Get all unique positions
  const allPositions = new Set<number>();
  characterArcs.arcs.forEach(arc => {
    arc.points.forEach(point => allPositions.add(point.position));
  });
  const positions = Array.from(allPositions).sort((a, b) => a - b);

  // Create labels
  positions.forEach(pos => labels.push(`Point ${pos + 1}`));

  // Create datasets
  characterArcs.arcs.forEach((arc, characterId) => {
    const isSelected = characterId === selectedCharacterId;
    const data = positions.map(pos => {
      const point = arc.points.find(p => p.position === pos);
      return point ? point.growth * 100 : null;
    });

    datasets.push({
      label: characterId,
      data,
      borderColor: isSelected ? '#3B82F6' : '#9CA3AF',
      backgroundColor: isSelected ? '#3B82F680' : '#9CA3AF80',
      borderWidth: isSelected ? 3 : 1,
      tension: 0.4,
    });
  });

  return { labels, datasets };
}

function createChartConfig(data: any, theme: 'light' | 'dark'): ChartConfiguration {
  const isDark = theme === 'dark';

  return {
    type: 'line',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: {
            color: isDark ? '#374151' : '#E5E7EB',
          },
          ticks: {
            color: isDark ? '#E5E7EB' : '#374151',
            callback: value => `${value}%`,
          },
        },
        x: {
          grid: {
            color: isDark ? '#374151' : '#E5E7EB',
          },
          ticks: {
            color: isDark ? '#E5E7EB' : '#374151',
          },
        },
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: isDark ? '#E5E7EB' : '#374151',
          },
        },
        tooltip: {
          backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
          titleColor: isDark ? '#E5E7EB' : '#374151',
          bodyColor: isDark ? '#E5E7EB' : '#374151',
          callbacks: {
            label: context => `Growth: ${context.parsed.y.toFixed(1)}%`,
          },
        },
      },
    },
  };
}

function calculateDevelopmentMetrics(
  characterArcs: AnalysisResult,
  selectedCharacterId?: string
): DevelopmentMetric[] {
  const currentPosition = Math.max(
    ...Array.from(characterArcs.arcs.values()).flatMap(arc => arc.points.map(p => p.position))
  );
  const previousPosition = Math.max(0, currentPosition - 1);

  const metrics: DevelopmentMetric[] = [
    {
      label: 'Average Growth',
      value: calculateAverageGrowth(Array.from(characterArcs.arcs.values())),
      previousValue: calculateAverageGrowthAtPosition(
        Array.from(characterArcs.arcs.values()),
        previousPosition
      ),
      trend: 'stable',
      color: '#10B981', // green
    },
    {
      label: 'Average Confidence',
      value: calculateAverageConfidence(Array.from(characterArcs.arcs.values())),
      previousValue: calculateAverageConfidenceAtPosition(
        Array.from(characterArcs.arcs.values()),
        previousPosition
      ),
      trend: 'stable',
      color: '#3B82F6', // blue
    },
    {
      label: 'Relationship Progress',
      value: calculateRelationshipProgress(Array.from(characterArcs.arcs.values())),
      previousValue: calculateRelationshipProgressAtPosition(
        Array.from(characterArcs.arcs.values()),
        previousPosition
      ),
      trend: 'stable',
      color: '#8B5CF6', // purple
    },
    {
      label: 'Resolution Rate',
      value: calculateResolutionRate(Array.from(characterArcs.arcs.values())),
      previousValue: 0,
      trend: 'stable',
      color: '#F59E0B', // yellow
    },
  ];

  // Calculate trends
  metrics.forEach(metric => {
    metric.trend = getTrend(metric.value, metric.previousValue);
  });

  return metrics;
}

function calculateAverageGrowth(arcs: CharacterArc[]): number {
  return arcs.reduce((sum, arc) => sum + arc.development.growth, 0) / arcs.length;
}

function calculateAverageConfidence(arcs: CharacterArc[]): number {
  return (
    arcs.reduce(
      (sum, arc) =>
        sum + arc.points.reduce((pSum, p) => pSum + p.confidence, 0) / arc.points.length,
      0
    ) / arcs.length
  );
}

function calculateRelationshipProgress(arcs: CharacterArc[]): number {
  const totalRelationships = arcs.reduce((sum, arc) => sum + arc.relationships.length, 0);
  const totalDevelopment = arcs.reduce(
    (sum, arc) => sum + arc.relationships.reduce((rSum, r) => rSum + r.development, 0),
    0
  );

  return totalRelationships > 0 ? totalDevelopment / (totalRelationships * 100) : 0;
}

function calculateResolutionRate(arcs: CharacterArc[]): number {
  return arcs.filter(arc => arc.points.some(p => p.type === 'resolution')).length / arcs.length;
}

function calculateAverageGrowthAtPosition(arcs: CharacterArc[], position: number): number {
  const growthValues = arcs
    .map(arc => {
      const point = arc.points.find(p => p.position === position);
      return point?.growth || 0;
    })
    .filter(growth => growth > 0);

  return growthValues.length > 0
    ? growthValues.reduce((sum, val) => sum + val, 0) / growthValues.length
    : 0;
}

function calculateAverageConfidenceAtPosition(arcs: CharacterArc[], position: number): number {
  const confidenceValues = arcs
    .map(arc => {
      const point = arc.points.find(p => p.position === position);
      return point?.confidence || 0;
    })
    .filter(confidence => confidence > 0);

  return confidenceValues.length > 0
    ? confidenceValues.reduce((sum, val) => sum + val, 0) / confidenceValues.length
    : 0;
}

function calculateRelationshipProgressAtPosition(arcs: CharacterArc[], position: number): number {
  const relationships = arcs.flatMap(arc => arc.relationships);
  const developmentAtPosition = relationships.reduce((sum, rel) => {
    const development = rel.development;
    return sum + (development > position ? development : 0);
  }, 0);

  return relationships.length > 0 ? developmentAtPosition / (relationships.length * 100) : 0;
}

function calculateGrowthFromPoints(points: CharacterArc['points']): number {
  if (points.length === 0) {
    return 0;
  }

  const growthValues = points.map(p => p.growth);
  return growthValues.reduce((sum, val) => sum + val, 0) / growthValues.length;
}

function getTrend(current: number, previous: number): 'up' | 'down' | 'stable' {
  const diff = current - previous;
  if (Math.abs(diff) < 0.01) {
    return 'stable';
  }
  return diff > 0 ? 'up' : 'down';
}

function getPointTypeColor(type: string, theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (type) {
    case 'setup':
      return `border-emerald-500 ${isDark ? 'bg-emerald-900' : 'bg-emerald-100'}`;
    case 'development':
      return `border-blue-500 ${isDark ? 'bg-blue-900' : 'bg-blue-100'}`;
    case 'crisis':
      return `border-red-500 ${isDark ? 'bg-red-900' : 'bg-red-100'}`;
    case 'resolution':
      return `border-purple-500 ${isDark ? 'bg-purple-900' : 'bg-purple-100'}`;
    default:
      return `border-gray-500 ${isDark ? 'bg-gray-900' : 'bg-gray-100'}`;
  }
}
