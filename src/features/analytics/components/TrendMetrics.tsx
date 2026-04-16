import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { usePerformanceMonitor } from '@/features/analytics/components/hooks/usePerformanceMonitor';
import { TrendMetric } from '@/features/analytics/components/types';

interface TrendMetricsProps {
  metrics: TrendMetric[];
  selectedMetric?: string;
}

export const TrendMetrics: React.FC<TrendMetricsProps> = ({
  metrics,
  selectedMetric,
}) => {
  usePerformanceMonitor('TrendMetrics');

  // Process metrics data
  const processedData = useMemo(() => {
    let filtered = metrics;
    if (selectedMetric) {
      filtered = metrics.filter(m => m.id === selectedMetric);
    }

    // Calculate statistics
    const stats = {
      averageValue:
        filtered.reduce((sum, m) => sum + m.currentValue, 0) / filtered.length,
      averageVolatility:
        filtered.reduce((sum, m) => sum + m.volatility, 0) / filtered.length,
      aboveTarget: filtered.filter(m => m.currentValue > (m.target || 0))
        .length,
      belowTarget: filtered.filter(m => m.currentValue < (m.target || 0))
        .length,
    };

    return { filtered, stats };
  }, [metrics, selectedMetric]);

  const data = {
    labels: processedData.filtered.map(m => m.name),
    datasets: [
      {
        label: 'Current Value',
        data: processedData.filtered.map(m => m.currentValue),
        backgroundColor: 'rgba(59, 130, 246, 0.5)', // blue
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
      {
        label: 'Historical Average',
        data: processedData.filtered.map(m => m.historicalAverage),
        backgroundColor: 'rgba(107, 114, 128, 0.5)', // gray
        borderColor: 'rgb(107, 114, 128)',
        borderWidth: 1,
      },
      {
        label: 'Target',
        data: processedData.filtered.map(m => m.target),
        type: 'line' as const,
        borderColor: 'rgb(139, 92, 246)', // purple
        borderDash: [5, 5],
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
            const metric = processedData.filtered[context[0].dataIndex];
            return [
              `Category: ${metric.category}`,
              `Unit: ${metric.unit || 'N/A'}`,
              `Volatility: ${(metric.volatility * 100).toFixed(1)}%`,
              metric.target &&
                `Target Gap: ${(metric.currentValue - metric.target).toFixed(
                  2
                )}`,
              `Historical Δ: ${(
                ((metric.currentValue - (metric.historicalAverage || 0)) /
                  (metric.historicalAverage || 1)) *
                100
              ).toFixed(1)}%`,
            ].filter(Boolean);
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Metrics Chart */}
      <div className="bg-white p-4 rounded-lg shadow">
        <Bar data={data} options={options} />
      </div>

      {/* Statistics Summary */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Value</div>
          <div className="font-medium">
            {processedData.stats.averageValue.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Volatility</div>
          <div className="font-medium">
            {(processedData.stats.averageVolatility * 100).toFixed(1)}%
          </div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Above Target</div>
          <div className="font-medium">{processedData.stats.aboveTarget}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Below Target</div>
          <div className="font-medium">{processedData.stats.belowTarget}</div>
        </div>
      </div>
    </div>
  );
};
