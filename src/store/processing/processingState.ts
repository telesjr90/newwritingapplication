import { atom, selector } from 'recoil';
import { ProcessingError, ProcessingMetrics, ProcessingStage } from '@/store/processing/types';

// Processing stage management
export const processingStageAtom = atom<ProcessingStage>({
  key: 'processingStage',
  default: 'idle',
});

// Processing queue management
export const processingQueueAtom = atom<{
  pending: string[];
  processing: string[];
  completed: string[];
}>({
  key: 'processingQueue',
  default: {
    pending: [],
    processing: [],
    completed: [],
  },
});

// Processing metrics
export const processingMetricsAtom = atom<ProcessingMetrics>({
  key: 'processingMetrics',
  default: {
    startTime: null,
    endTime: null,
    duration: 0,
    itemsProcessed: 0,
    averageProcessingTime: 0,
    errorRate: 0,
  },
});

// Processing errors
export const processingErrorsAtom = atom<ProcessingError[]>({
  key: 'processingErrors',
  default: [],
});

// Derived processing state
export const processingStateSelector = selector({
  key: 'processingState',
  get: ({ get }) => {
    const stage = get(processingStageAtom);
    const queue = get(processingQueueAtom);
    const metrics = get(processingMetricsAtom);
    const errors = get(processingErrorsAtom);

    return {
      stage,
      isProcessing: stage !== 'idle' && stage !== 'completed',
      queueLength: queue.pending.length,
      activeItems: queue.processing.length,
      completedItems: queue.completed.length,
      hasErrors: errors.length > 0,
      performance: {
        throughput: metrics.itemsProcessed / (metrics.duration || 1),
        errorRate: metrics.errorRate,
        averageProcessingTime: metrics.averageProcessingTime,
      },
    };
  },
});

// Health check selector
export const processingHealthSelector = selector({
  key: 'processingHealth',
  get: ({ get }) => {
    const state = get(processingStateSelector);
    const errors = get(processingErrorsAtom);
    const metrics = get(processingMetricsAtom);

    const errorThreshold = 0.1; // 10% error rate threshold
    const queueThreshold = 100; // Maximum acceptable queue length
    const processingTimeThreshold = 5000; // 5 seconds per item threshold

    return {
      healthy:
        metrics.errorRate < errorThreshold &&
        state.queueLength < queueThreshold &&
        metrics.averageProcessingTime < processingTimeThreshold,
      metrics: {
        errorRate: metrics.errorRate,
        queueHealth: state.queueLength < queueThreshold,
        processingSpeed: metrics.averageProcessingTime < processingTimeThreshold,
      },
      recentErrors: errors.slice(-5), // Last 5 errors
      recommendations: generateHealthRecommendations(state, metrics),
    };
  },
});

// Helper function for health recommendations
function generateHealthRecommendations(
  state: ReturnType<typeof processingStateSelector>,
  metrics: ProcessingMetrics,
): string[] {
  const recommendations: string[] = [];

  if (state.queueLength > 50) {
    recommendations.push('Consider increasing processing capacity');
  }
  if (metrics.errorRate > 0.05) {
    recommendations.push('Investigate error patterns');
  }
  if (metrics.averageProcessingTime > 3000) {
    recommendations.push('Optimize processing pipeline');
  }

  return recommendations;
}
