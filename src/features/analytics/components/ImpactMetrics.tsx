import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { usePerformanceMonitor } from '@/features/analytics/components/hooks/usePerformanceMonitor';
import { monitoring } from '@/features/analytics/components/services/monitoring';
import { ImpactMetric } from '@/features/analytics/components/types';

interface ImpactMetricsProps {
  metrics: ImpactMetric[];
  selectedCategory?: string;
}

export const ImpactMetrics: React.FC<ImpactMetricsProps> = ({
  metrics,
  selectedCategory,
}) => {
  usePerformanceMonitor('ImpactMetrics');

  // Filter and process metrics
  const processedMetrics = useMemo(() => {
    let filtered = metrics;
    if (selectedCategory) {
      filtered = metrics.filter(m => m.category === selectedCategory);
    }

    // Group metrics by trend
    const byTrend = filtered.reduce((acc, metric) => {
      acc[metric.trend] = (acc[metric.trend] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate averages
    const averages = {
      value: filtered.reduce((sum, m) => sum + m.value, 0) / filtered.length,
      target:
        filtered.reduce((sum, m) => sum + (m.target || 0), 0) / filtered.length,
      baseline:
        filtered.reduce((sum, m) => sum + (m.baseline || 0), 0) /
        filtered.length,
    };

    return { filtered, byTrend, averages };
  }, [metrics, selectedCategory]);

  // Chart data
  const data = {
    labels: processedMetrics.filtered.map(m => m.name),
    datasets: [
      {
        label: 'Current Value',
        data: processedMetrics.filtered.map(m => m.value),
        backgroundColor: processedMetrics.filtered.map(
          m =>
            m.trend === 'improving'
              ? 'rgba(16, 185, 129, 0.5)' // green
              : m.trend === 'deteriorating'
              ? 'rgba(239, 68, 68, 0.5)' // red
              : 'rgba(59, 130, 246, 0.5)' // blue
        ),
        borderColor: processedMetrics.filtered.map(m =>
          m.trend === 'improving'
            ? 'rgb(16, 185, 129)'
            : m.trend === 'deteriorating'
            ? 'rgb(239, 68, 68)'
            : 'rgb(59, 130, 246)'
        ),
        borderWidth: 1,
      },
      {
        label: 'Target',
        data: processedMetrics.filtered.map(m => m.target),
        type: 'line' as const,
        borderColor: 'rgb(139, 92, 246)', // purple
        borderDash: [5, 5],
        fill: false,
      },
      {
        label: 'Baseline',
        data: processedMetrics.filtered.map(m => m.baseline),
        type: 'line' as const,
        borderColor: 'rgb(107, 114, 128)', // gray
        borderDash: [2, 2],
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          afterBody: (context: any) => {
            const metric = processedMetrics.filtered[context[0].dataIndex];
            return [
              `Trend: ${metric.trend}`,
              `Category: ${metric.category}`,
              `Impact: ${metric.impact}`,
              `Severity: ${metric.severity}`,
              `Affected Areas: ${metric.affectedAreas.join(', ')}`,
              metric.target
                ? `Target Gap: ${(metric.target - metric.value).toFixed(2)}`
                : null,
              metric.baseline
                ? `Change from Baseline: ${(
                    ((metric.value - metric.baseline) / metric.baseline) *
                    100
                  ).toFixed(1)}%`
                : null,
            ].filter(Boolean);
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Value',
        },
      },
    },
    onClick: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        const metric = processedMetrics.filtered[index];
        monitoring.logEvent('impact_metric_clicked', {
          metricId: metric.id,
          name: metric.name,
          category: metric.category,
        });
      }
    },
  };

  return (
    <div className="space-y-6">
      {/* Main Chart */}
      <div className="bg-white p-4 rounded-lg shadow">
        <Bar data={data} options={options} />
      </div>

      {/* Trend Summary */}
      <div className="grid grid-cols-3 gap-4">
        {['improving', 'stable', 'deteriorating'].map(trend => (
          <div key={trend} className="text-center">
            <div
              className={`text-sm font-medium ${
                trend === 'improving'
                  ? 'text-green-600'
                  : trend === 'deteriorating'
                  ? 'text-red-600'
                  : 'text-blue-600'
              }`}
            >
              {trend.charAt(0).toUpperCase() + trend.slice(1)}
            </div>
            <div className="text-2xl font-bold">
              {processedMetrics.byTrend[trend] || 0}
            </div>
          </div>
        ))}
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Value</div>
          <div className="font-medium">
            {processedMetrics.averages.value.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Target</div>
          <div className="font-medium">
            {processedMetrics.averages.target.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Baseline</div>
          <div className="font-medium">
            {processedMetrics.averages.baseline.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};
