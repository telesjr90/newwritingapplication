import { Middleware } from 'redux';
import { performanceMonitor } from '@/store/middleware/performance/monitor';
import { logger } from '@/store/middleware/logging/config';

interface OptimisticAction {
  type: string;
  meta?: {
    optimistic?: boolean;
    rollback?: {
      type: string;
      payload: any;
    };
  };
}

const optimisticUpdatesMiddleware: Middleware = store => next => action => {
  const measurementId = `optimistic-update-${action.type}`;
  
  if (!action.meta?.optimistic) {
    return next(action);
  }

  performanceMonitor.startMeasurement(measurementId);

  try {
    // Store the current state for potential rollback
    const previousState = store.getState();
    
    // Apply the optimistic update
    const result = next(action);
    
    logger.debug('Applied optimistic update', {
      actionType: action.type,
      timestamp: Date.now()
    });

    // Return a promise that can be used to handle success/failure
    return Promise.resolve(result).catch(error => {
      logger.error('Optimistic update failed, rolling back', {
        actionType: action.type,
        error
      });

      // Dispatch rollback action if provided
      if (action.meta?.rollback) {
        store.dispatch({
          type: action.meta.rollback.type,
          payload: action.meta.rollback.payload
        });
      }

      throw error;
    }).finally(() => {
      performanceMonitor.endMeasurement(measurementId);
    });

  } catch (error) {
    performanceMonitor.endMeasurement(measurementId);
    throw error;
  }
};

export default optimisticUpdatesMiddleware; 
