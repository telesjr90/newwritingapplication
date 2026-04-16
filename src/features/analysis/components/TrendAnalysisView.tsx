import React, { useState, useMemo, useCallback } from 'react';
import { useBeliefSystem } from '@/features/analysis/components/contexts/AnalysisContext';
import { LoadingSpinner } from '@/features/analysis/components/common/LoadingSpinner';
import { ErrorDisplay } from '@/features/analysis/components/error/ErrorDisplay';
import { TrendChart } from '@/features/analysis/components/visualization/TrendChart';
import { TrendMetrics } from '@/features/analysis/components/visualization/TrendMetrics';
import { TrendComparison } from '@/features/analysis/components/visualization/TrendComparison';
import { VirtualizedList } from '@/features/analysis/components/common/VirtualizedList';
import { usePerformanceMonitor } from '@/features/analysis/components/hooks/usePerformanceMonitor';
import { monitoring } from '@/features/analysis/components/services/monitoring';
import type { Trend, TrendMetric, TrendFilter, TrendSort } from '@/features/analysis/components/types/trend';

export const TrendAnalysisView: React.FC = () => {
  const { 
    trendAnalysis,
    loading,
    error,
    updateTrendAnalysis
  } = useBeliefSystem();

  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [filter, setFilter] = useState<TrendFilter>({});
  const [sort, setSort] = useState<TrendSort>({
    field: 'confidence',
    direction: 'desc'
  });

  // Monitor performance
  usePerformanceMonitor('TrendAnalysisView');

  // Log component mount
  React.useEffect(() => {
    monitoring.logEvent('trend_analysis_view_mounted');
    return () => {
      monitoring.logEvent('trend_analysis_view_unmounted');
    };
  }, []);

  // Filter and sort trends
  const filteredTrends = useMemo(() => {
    if (!trendAnalysis) {return [];}

    let results = [...trendAnalysis.trends];

    // Apply metric filter
    if (selectedMetric) {
      results = results.filter(t => t.metricId === selectedMetric);
    }

    // Apply custom filters
    if (filter.direction) {
      results = results.filter(t => t.direction === filter.direction);
    }
    if (filter.minConfidence) {
      results = results.filter(t => t.confidence >= filter.minConfidence);
    }
    if (filter.seasonality) {
      results = results.filter(t => t.seasonality?.pattern === filter.seasonality);
    }

    // Apply sorting
    results.sort((a, b) => {
      const aValue = a[sort.field];
      const bValue = b[sort.field];
      return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
    });

    return results;
  }, [trendAnalysis, selectedMetric, filter, sort]);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilter: Partial<TrendFilter>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
    monitoring.logEvent('trend_filter_changed', { filter: newFilter });
  }, []);

  // Handle sort changes
  const handleSortChange = useCallback((field: keyof Trend) => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    monitoring.logEvent('trend_sort_changed', { field });
  }, []);

  // Handle metric selection
  const handleMetricSelect = useCallback((metricId: string | null) => {
    setSelectedMetric(metricId);
    monitoring.logEvent('trend_metric_selected', { metricId });
  }, []);

  if (loading) {return <LoadingSpinner />;}
  if (error) {return <ErrorDisplay error={error} />;}
  if (!trendAnalysis) {return <div>No trend analysis available</div>;}

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Trend Analysis</h2>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="space-x-4">
          <select
            value={filter.direction || ''}
            onChange={e => handleFilterChange({ direction: e.target.value as Trend['direction'] || undefined })}
            className="px-3 py-2 border rounded"
          >
            <option value="">All Directions</option>
            <option value="increasing">Increasing</option>
            <option value="decreasing">Decreasing</option>
            <option value="stable">Stable</option>
          </select>

          <select
            value={sort.field}
            onChange={e => handleSortChange(e.target.value as keyof Trend)}
            className="px-3 py-2 border rounded"
          >
            <option value="confidence">Confidence</option>
            <option value="volatility">Volatility</option>
            <option value="significance">Significance</option>
          </select>
        </div>

        <div className="text-sm text-gray-500">
          Showing {filteredTrends.length} of {trendAnalysis.trends.length} trends
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Trend Chart</h3>
          <TrendChart
            trends={filteredTrends}
            selectedMetric={selectedMetric}
            onMetricSelect={handleMetricSelect}
          />
        </div>

        {/* Trend Metrics */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Trend Metrics</h3>
          <TrendMetrics
            metrics={trendAnalysis.metrics}
            selectedMetric={selectedMetric}
          />
        </div>

        {/* Trend Comparison */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Trend Correlations</h3>
          <TrendComparison
            trends={filteredTrends}
            correlations={trendAnalysis.correlations}
            selectedMetric={selectedMetric}
          />
        </div>

        {/* Trend List */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Trends</h3>
          <VirtualizedList
            items={filteredTrends}
            height={400}
            itemHeight={100}
            renderItem={(trend) => (
              <div key={trend.id} className="p-4 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{trend.name}</h4>
                    <p className="text-sm text-gray-600">{trend.description}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        trend.direction === 'increasing' ? 'bg-green-100 text-green-800' :
                        trend.direction === 'decreasing' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {trend.direction}
                      </span>
                      <span className="text-xs text-gray-500">
                        Confidence: {(trend.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {trend.dataPoints.length} data points
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
}; 
