import React, { useCallback, useEffect } from 'react';
import { useOptimizedState } from '@/features/analysis/components/hooks/useOptimizedState';
import { performanceMonitor } from '@/features/analysis/components/performance/monitor';
import { logger } from '@/features/analysis/components/logging/config';

interface TrendPoint {
  timestamp: number;
  value: number;
  volatility: number;
}

interface TrendMetric {
  id: string;
  name: string;
  category: 'short' | 'medium' | 'long';
  points: TrendPoint[];
  direction: number;
  momentum: number;
  correlations: Array<{
    targetId: string;
    coefficient: number;
  }>;
}

interface AnalysisState {
  metrics: TrendMetric[];
  isAnalyzing: boolean;
  lastUpdateTime: number;
  updateQueue: Array<{
    metricId: string;
    point: TrendPoint;
  }>;
}

interface TrendAnalysisProps {
  initialMetrics: TrendMetric[];
  onMetricUpdate: (metricId: string, point: TrendPoint) => void;
  volatilityThreshold?: number;
  momentumThreshold?: number;
  correlationThreshold?: number;
  batchSize?: number;
}

export const TrendAnalysis = ({
  initialMetrics,
  onMetricUpdate,
  volatilityThreshold = 0.2,
  momentumThreshold = 0.3,
  correlationThreshold = 0.7,
  batchSize = 5
}: TrendAnalysisProps): React.ReactElement => {
  const [analysisState, setAnalysisState] = useOptimizedState<AnalysisState>(
    {
      metrics: initialMetrics,
      isAnalyzing: false,
      lastUpdateTime: 0,
      updateQueue: []
    },
    {
      memoize: true,
      batchTimeMs: 100, // Batch updates within 100ms
      onBatchComplete: (updates) => {
        const latest = updates[updates.length - 1];
        logger.debug('Analysis state updated', {
          metricCount: latest.metrics.length,
          queueLength: latest.updateQueue.length,
          isAnalyzing: latest.isAnalyzing
        });
      }
    }
  );

  const calculateTrendMetrics = useCallback((points: TrendPoint[]) => {
    const startTime = performance.now();
    try {
      if (points.length < 2) {
        return { direction: 0, momentum: 0, volatility: 0 };
      }

      // Calculate direction (slope of linear regression)
      const n = points.length;
      const sumX = points.reduce((acc, p) => acc + p.timestamp, 0);
      const sumY = points.reduce((acc, p) => acc + p.value, 0);
      const sumXY = points.reduce((acc, p) => acc + p.timestamp * p.value, 0);
      const sumXX = points.reduce((acc, p) => acc + p.timestamp * p.timestamp, 0);
      
      const direction = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

      // Calculate momentum (rate of change in direction)
      const halfLength = Math.floor(n / 2);
      const recentPoints = points.slice(-halfLength);
      const olderPoints = points.slice(0, -halfLength);
      
      const recentAvg = recentPoints.reduce((acc, p) => acc + p.value, 0) / recentPoints.length;
      const olderAvg = olderPoints.reduce((acc, p) => acc + p.value, 0) / olderPoints.length;
      
      const momentum = (recentAvg - olderAvg) / olderAvg;

      // Calculate average volatility
      const avgVolatility = points.reduce((acc, p) => acc + p.volatility, 0) / n;

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction('TrendAnalysis', 'calculateMetrics', duration);
      logger.debug('Trend metrics calculated', { direction, momentum, avgVolatility, duration });

      return { direction, momentum, volatility: avgVolatility };
    } catch (error) {
      logger.error('Error calculating trend metrics:', { error });
      return { direction: 0, momentum: 0, volatility: 0 };
    }
  }, []);

  const calculateCorrelation = useCallback((points1: TrendPoint[], points2: TrendPoint[]) => {
    const startTime = performance.now();
    try {
      const timestamps = new Set([...points1.map(p => p.timestamp), ...points2.map(p => p.timestamp)]);
      const sortedTimestamps = Array.from(timestamps).sort();

      const values1: number[] = [];
      const values2: number[] = [];

      sortedTimestamps.forEach(ts => {
        const point1 = points1.find(p => p.timestamp === ts);
        const point2 = points2.find(p => p.timestamp === ts);

        if (point1 && point2) {
          values1.push(point1.value);
          values2.push(point2.value);
        }
      });

      if (values1.length < 2) {return 0;}

      const avg1 = values1.reduce((a, b) => a + b) / values1.length;
      const avg2 = values2.reduce((a, b) => a + b) / values2.length;

      const diffProd = values1.map((a, i) => (a - avg1) * (values2[i] - avg2));
      const sqrtDiffProd = Math.sqrt(
        values1.reduce((a, b) => a + Math.pow(b - avg1, 2), 0) *
        values2.reduce((a, b) => a + Math.pow(b - avg2, 2), 0)
      );

      const correlation = diffProd.reduce((a, b) => a + b) / sqrtDiffProd;

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction('TrendAnalysis', 'calculateCorrelation', duration);
      logger.debug('Correlation calculated', { correlation, duration });

      return correlation;
    } catch (error) {
      logger.error('Error calculating correlation:', { error });
      return 0;
    }
  }, []);

  const processUpdateQueue = useCallback(async () => {
    if (analysisState.isAnalyzing || analysisState.updateQueue.length === 0) {
      return;
    }

    const startTime = performance.now();
    try {
      setAnalysisState(prev => ({ ...prev, isAnalyzing: true }), 'high');

      // Process updates in batches
      const batch = analysisState.updateQueue.slice(0, batchSize);
      const remainingQueue = analysisState.updateQueue.slice(batchSize);

      // Update metrics
      const updatedMetrics = [...analysisState.metrics];
      for (const update of batch) {
        const metricIndex = updatedMetrics.findIndex(metric => metric.id === update.metricId);
        if (metricIndex !== -1) {
          const metric = updatedMetrics[metricIndex];
          
          // Add new point
          const updatedPoints = [...metric.points, update.point].sort((a, b) => a.timestamp - b.timestamp);
          
          // Calculate new trend metrics
          const { direction, momentum, volatility } = calculateTrendMetrics(updatedPoints);
          
          // Update metric
          updatedMetrics[metricIndex] = {
            ...metric,
            points: updatedPoints,
            direction,
            momentum
          };

          // Notify parent component
          onMetricUpdate(metric.id, update.point);

          // Update correlations if significant changes detected
          if (volatility >= volatilityThreshold || Math.abs(momentum) >= momentumThreshold) {
            // Recalculate correlations with other metrics
            const correlations = updatedMetrics
              .filter(m => m.id !== metric.id)
              .map(m => ({
                targetId: m.id,
                coefficient: calculateCorrelation(updatedPoints, m.points)
              }))
              .filter(c => Math.abs(c.coefficient) >= correlationThreshold);

            updatedMetrics[metricIndex].correlations = correlations;
          }
        }
      }

      setAnalysisState(
        prev => ({
          ...prev,
          metrics: updatedMetrics,
          updateQueue: remainingQueue,
          isAnalyzing: false,
          lastUpdateTime: Date.now()
        }),
        'high'
      );

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction('TrendAnalysis', 'processUpdates', duration);
      logger.debug('Update batch processed', {
        batchSize: batch.length,
        remainingUpdates: remainingQueue.length,
        duration
      });
    } catch (error) {
      logger.error('Error processing update queue:', { error });
      setAnalysisState(prev => ({ ...prev, isAnalyzing: false }), 'high');
    }
  }, [
    analysisState,
    batchSize,
    volatilityThreshold,
    momentumThreshold,
    correlationThreshold,
    calculateTrendMetrics,
    calculateCorrelation,
    onMetricUpdate,
    setAnalysisState
  ]);

  const queueMetricUpdate = useCallback((metricId: string, point: TrendPoint) => {
    setAnalysisState(
      prev => ({
        ...prev,
        updateQueue: [...prev.updateQueue, { metricId, point }]
      }),
      'low' // Use low priority for queuing updates
    );
  }, [setAnalysisState]);

  useEffect(() => {
    const interval = setInterval(() => {
      processUpdateQueue();
    }, 100); // Process queue every 100ms

    return () => clearInterval(interval);
  }, [processUpdateQueue]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Trend Analysis</h3>
        <div className="text-sm text-gray-500">
          {analysisState.updateQueue.length > 0 ? (
            `Processing updates (${analysisState.updateQueue.length} remaining)`
          ) : (
            'Up to date'
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {analysisState.metrics.map(metric => {
          const momentumClass = Math.abs(metric.momentum) >= momentumThreshold
            ? metric.momentum > 0 ? 'text-green-500' : 'text-red-500'
            : 'text-gray-500';

          return (
            <div
              key={metric.id}
              className="p-4 bg-white rounded-lg shadow"
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{metric.name}</span>
                <span className={`text-sm ${momentumClass}`}>
                  {metric.momentum >= 0 ? '↑' : '↓'}
                  {Math.abs(metric.momentum * 100).toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Direction</span>
                  <span>{(metric.direction * 100).toFixed(1)}°</span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      metric.category === 'short' ? 'bg-blue-500' :
                      metric.category === 'medium' ? 'bg-green-500' :
                      'bg-purple-500'
                    }`}
                    style={{
                      width: '100%',
                      transform: `scaleX(${Math.abs(metric.direction)})`,
                      transformOrigin: metric.direction >= 0 ? 'left' : 'right'
                    }}
                  />
                </div>
              </div>
              {metric.correlations.length > 0 && (
                <div className="mt-2">
                  <div className="text-xs text-gray-500 mb-1">Strong Correlations</div>
                  <div className="space-y-1">
                    {metric.correlations.map(correlation => {
                      const correlatedMetric = analysisState.metrics.find(m => m.id === correlation.targetId);
                      if (!correlatedMetric) {return null;}

                      return (
                        <div
                          key={correlation.targetId}
                          className="flex justify-between text-xs"
                        >
                          <span className="text-gray-600">{correlatedMetric.name}</span>
                          <span className={correlation.coefficient >= 0 ? 'text-green-500' : 'text-red-500'}>
                            {(correlation.coefficient * 100).toFixed(1)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="mt-2 text-xs text-gray-500">
                {metric.category.charAt(0).toUpperCase() + metric.category.slice(1)} Term Trend
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}; 
