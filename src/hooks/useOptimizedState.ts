import { useState, useCallback, useRef, useEffect } from 'react';
import { performanceMonitor } from '@/hooks/performance/monitor';
import { logger } from '@/hooks/logging/config';

interface BatchUpdate<T> {
  type: 'update';
  value: T | ((prev: T) => T);
  priority?: 'high' | 'low';
  timestamp: number;
}

interface UseOptimizedStateOptions<T> {
  batchTimeMs?: number;
  memoize?: boolean;
  onBatchComplete?: (updates: T[]) => void;
  isEqual?: (a: T, b: T) => boolean;
}

function defaultIsEqual<T>(a: T, b: T): boolean {
  if (typeof a === 'object' && typeof b === 'object') {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return a === b;
}

export function useOptimizedState<T>(
  initialState: T | (() => T),
  options: UseOptimizedStateOptions<T> = {}
): [T, (value: T | ((prev: T) => T), priority?: 'high' | 'low') => void] {
  const {
    batchTimeMs = 16, // Default to one frame at 60fps
    memoize = true,
    onBatchComplete,
    isEqual = defaultIsEqual
  } = options;

  const [state, setState] = useState<T>(initialState);
  const batchedUpdates = useRef<BatchUpdate<T>[]>([]);
  const batchTimeout = useRef<NodeJS.Timeout | null>(null);
  const memoizedValues = useRef<Map<string, T>>(new Map());

  // Process batched updates
  const processBatch = useCallback(() => {
    const startTime = performance.now();
    const updates = batchedUpdates.current;

    if (updates.length === 0) {return;}

    // Sort updates by priority and timestamp
    updates.sort((a: BatchUpdate<T>, b: BatchUpdate<T>) => {
      if (a.priority === 'high' && b.priority !== 'high') {return -1;}
      if (a.priority !== 'high' && b.priority === 'high') {return 1;}
      return a.timestamp - b.timestamp;
    });

    // Apply updates in sequence
    let finalState = state;
    for (const update of updates) {
      const newValue = typeof update.value === 'function'
        ? (update.value as (prev: T) => T)(finalState)
        : update.value;

      if (memoize) {
        const valueKey = JSON.stringify(newValue);
        if (memoizedValues.current.has(valueKey)) {
          finalState = memoizedValues.current.get(valueKey)!;
        } else {
          memoizedValues.current.set(valueKey, newValue);
          finalState = newValue;
        }
      } else {
        finalState = newValue;
      }
    }

    // Only update if the state has actually changed
    if (!isEqual(state, finalState)) {
      setState(finalState);
      onBatchComplete?.([finalState]);
    }

    // Clear the batch
    batchedUpdates.current = [];

    // Log performance metrics
    const endTime = performance.now();
    const duration = endTime - startTime;
    performanceMonitor.trackInteraction('StateBatch', 'process', duration);
    logger.debug('Processed state batch', {
      updates: updates.length,
      duration,
      stateChanged: !isEqual(state, finalState)
    });
  }, [state, memoize, isEqual, onBatchComplete]);

  // Queue an update
  const queueUpdate = useCallback((
    value: T | ((prev: T) => T),
    priority: 'high' | 'low' = 'low'
  ) => {
    const update: BatchUpdate<T> = {
      type: 'update',
      value,
      priority,
      timestamp: performance.now()
    };

    batchedUpdates.current.push(update);

    // Process immediately for high priority updates
    if (priority === 'high') {
      if (batchTimeout.current) {
        clearTimeout(batchTimeout.current);
        batchTimeout.current = null;
      }
      processBatch();
    } else {
      // Schedule batch processing
      if (!batchTimeout.current) {
        batchTimeout.current = setTimeout(() => {
          batchTimeout.current = null;
          processBatch();
        }, batchTimeMs);
      }
    }
  }, [batchTimeMs, processBatch]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (batchTimeout.current) {
        clearTimeout(batchTimeout.current);
      }
      if (batchedUpdates.current.length > 0) {
        processBatch();
      }
    };
  }, [processBatch]);

  // Clean up memoized values periodically
  useEffect(() => {
    if (!memoize) {return;}

    const cleanupInterval = setInterval(() => {
      if (memoizedValues.current.size > 1000) {
        memoizedValues.current.clear();
        logger.debug('Cleared memoized state values');
      }
    }, 60000); // Clean up every minute

    return () => clearInterval(cleanupInterval);
  }, [memoize]);

  return [state, queueUpdate];
} 
