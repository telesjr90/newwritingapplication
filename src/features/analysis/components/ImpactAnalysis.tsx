import React, { useCallback, useEffect } from 'react';
import { useOptimizedState } from '@/features/analysis/components/hooks/useOptimizedState';
import { performanceMonitor } from '@/features/analysis/components/performance/monitor';
import { logger } from '@/features/analysis/components/logging/config';

interface ImpactMetric {
  id: string;
  name: string;
  value: number;
  severity: number;
  likelihood: number;
  category: 'direct' | 'indirect' | 'cumulative' | 'residual';
  influences: Array<{
    targetId: string;
    weight: number;
  }>;
}

interface AnalysisState {
  metrics: ImpactMetric[];
  isAnalyzing: boolean;
  lastUpdateTime: number;
  updateQueue: Array<{
    metricId: string;
    value: number;
    severity: number;
    likelihood: number;
  }>;
}

interface ImpactAnalysisProps {
  initialMetrics: ImpactMetric[];
  onMetricUpdate: (metricId: string, value: number, severity: number, likelihood: number) => void;
  updateThreshold?: number;
  severityThreshold?: number;
  likelihoodThreshold?: number;
  batchSize?: number;
}

export const ImpactAnalysis = ({
  initialMetrics,
  onMetricUpdate,
  updateThreshold = 0.05,
  severityThreshold = 0.6,
  likelihoodThreshold = 0.4,
  batchSize = 5
}: ImpactAnalysisProps): React.ReactElement => {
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
            const riskScore = update.severity * update.likelihood;
            const significantChange = riskScore >= severityThreshold * likelihoodThreshold;

            updatedMetrics[metricIndex] = {
              ...metric,
              value: update.value,
              severity: update.severity,
              likelihood: update.likelihood
            };

            // Notify parent component
            onMetricUpdate(metric.id, update.value, update.severity, update.likelihood);

            // Update influenced metrics if change is significant
            if (significantChange) {
              const propagationFactor = 0.7;
              metric.influences.forEach(influence => {
                const influencedIndex = updatedMetrics.findIndex(m => m.id === influence.targetId);
                if (influencedIndex !== -1) {
                  const influencedMetric = updatedMetrics[influencedIndex];
                  const impactValue = valueDiff * influence.weight * propagationFactor;
                  
                  updatedMetrics[influencedIndex] = {
                    ...influencedMetric,
                    value: Math.max(0, Math.min(1, influencedMetric.value + impactValue)),
                    likelihood: Math.max(0, Math.min(1, influencedMetric.likelihood * propagationFactor))
                  };
                }
              });
            }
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
      performanceMonitor.trackInteraction('ImpactAnalysis', 'processUpdates', duration);
      logger.debug('Update batch processed', {
        batchSize: batch.length,
        remainingUpdates: remainingQueue.length,
        duration
      });
    } catch (error) {
      logger.error('Error processing update queue:', { error });
      setAnalysisState(prev => ({ ...prev, isAnalyzing: false }), 'high');
    }
  }, [analysisState, batchSize, updateThreshold, severityThreshold, likelihoodThreshold, onMetricUpdate, setAnalysisState]);

  const queueMetricUpdate = useCallback((
    metricId: string,
    value: number,
    severity: number,
    likelihood: number
  ) => {
    setAnalysisState(
      prev => ({
        ...prev,
        updateQueue: [...prev.updateQueue, { metricId, value, severity, likelihood }]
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
        <h3 className="text-lg font-medium">Impact Analysis</h3>
        <div className="text-sm text-gray-500">
          {analysisState.updateQueue.length > 0 ? (
            `Processing updates (${analysisState.updateQueue.length} remaining)`
          ) : (
            'Up to date'
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analysisState.metrics.map(metric => {
          const riskScore = metric.severity * metric.likelihood;
          const riskClass = riskScore >= 0.6 ? 'bg-red-500' :
                          riskScore >= 0.3 ? 'bg-yellow-500' :
                          'bg-green-500';

          return (
            <div
              key={metric.id}
              className="p-4 bg-white rounded-lg shadow"
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{metric.name}</span>
                <span className={`text-sm ${riskClass.replace('bg-', 'text-')}`}>
                  Risk Score: {(riskScore * 100).toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Severity</span>
                  <span>{(metric.severity * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 transition-all duration-300"
                    style={{ width: `${metric.severity * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Likelihood</span>
                  <span>{(metric.likelihood * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${metric.likelihood * 100}%` }}
                  />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {metric.category.charAt(0).toUpperCase() + metric.category.slice(1)} Impact
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}; 
