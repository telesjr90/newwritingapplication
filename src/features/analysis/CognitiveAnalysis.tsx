import React, { useCallback, useEffect } from 'react';
import { useOptimizedState } from '@/features/analysis/components/hooks/useOptimizedState';
import { performanceMonitor } from '@/features/analysis/components/performance/monitor';
import { logger } from '@/features/analysis/components/logging/config';

interface CognitiveMetric {
  id: string;
  name: string;
  value: number;
  trend: number;
  category: 'attention' | 'memory' | 'processing' | 'reasoning';
}

interface AnalysisState {
  metrics: CognitiveMetric[];
  isAnalyzing: boolean;
  lastUpdateTime: number;
  updateQueue: Array<{
    metricId: string;
    value: number;
  }>;
}

interface CognitiveAnalysisProps {
  initialMetrics: CognitiveMetric[];
  onMetricUpdate: (metricId: string, value: number) => void;
  updateThreshold?: number;
  batchSize?: number;
}

export const CognitiveAnalysis = ({
  initialMetrics,
  onMetricUpdate,
  updateThreshold = 0.05,
  batchSize = 5
}: CognitiveAnalysisProps): React.ReactElement => {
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
          const valueDiff = Math.abs(metric.value - update.value);
          
          if (valueDiff >= updateThreshold) {
            const trend = update.value - metric.value;
            updatedMetrics[metricIndex] = {
              ...metric,
              value: update.value,
              trend
            };

            // Notify parent component
            onMetricUpdate(metric.id, update.value);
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
      performanceMonitor.trackInteraction('CognitiveAnalysis', 'processUpdates', duration);
      logger.debug('Update batch processed', {
        batchSize: batch.length,
        remainingUpdates: remainingQueue.length,
        duration
      });
    } catch (error) {
      logger.error('Error processing update queue:', { error });
      setAnalysisState(prev => ({ ...prev, isAnalyzing: false }), 'high');
    }
  }, [analysisState, batchSize, updateThreshold, onMetricUpdate, setAnalysisState]);

  const queueMetricUpdate = useCallback((metricId: string, value: number) => {
    setAnalysisState(
      prev => ({
        ...prev,
        updateQueue: [...prev.updateQueue, { metricId, value }]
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
        <h3 className="text-lg font-medium">Cognitive Analysis</h3>
        <div className="text-sm text-gray-500">
          {analysisState.updateQueue.length > 0 ? (
            `Processing updates (${analysisState.updateQueue.length} remaining)`
          ) : (
            'Up to date'
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analysisState.metrics.map(metric => (
          <div
            key={metric.id}
            className="p-4 bg-white rounded-lg shadow"
          >
            <div className="flex justify-between items-center">
              <span className="font-medium">{metric.name}</span>
              <span className={`text-sm ${
                metric.trend > 0 ? 'text-green-500' : metric.trend < 0 ? 'text-red-500' : 'text-gray-500'
              }`}>
                {metric.trend > 0 ? '↑' : metric.trend < 0 ? '↓' : '−'}
                {Math.abs(metric.trend * 100).toFixed(1)}%
              </span>
            </div>
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  metric.category === 'attention' ? 'bg-blue-500' :
                  metric.category === 'memory' ? 'bg-green-500' :
                  metric.category === 'processing' ? 'bg-yellow-500' :
                  'bg-purple-500'
                }`}
                style={{ width: `${metric.value * 100}%` }}
              />
            </div>
            <div className="mt-1 text-xs text-gray-500">
              {metric.category.charAt(0).toUpperCase() + metric.category.slice(1)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 
