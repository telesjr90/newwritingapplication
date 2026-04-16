import { useCallback, useRef, useState } from 'react';

interface UseRetryOptions {
  maxAttempts?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffFactor?: number;
}

interface UseRetryResult<T> {
  execute: (fn: () => Promise<T>) => Promise<T>;
  attempts: number;
  isRetrying: boolean;
  reset: () => void;
}

const DEFAULT_OPTIONS: Required<UseRetryOptions> = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
};

export function useRetry<T>(options: UseRetryOptions = {}): UseRetryResult<T> {
  const {
    maxAttempts,
    initialDelay,
    maxDelay,
    backoffFactor,
  } = { ...DEFAULT_OPTIONS, ...options };

  const [attempts, setAttempts] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const reset = useCallback(() => {
    setAttempts(0);
    setIsRetrying(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  const execute = useCallback(
    async (fn: () => Promise<T>): Promise<T> => {
      try {
        const result = await fn();
        reset();
        return result;
      } catch (error) {
        if (attempts >= maxAttempts - 1) {
          reset();
          throw error;
        }

        setAttempts(prev => prev + 1);
        setIsRetrying(true);

        const delay = Math.min(
          initialDelay * Math.pow(backoffFactor, attempts),
          maxDelay
        );

        await new Promise(resolve => {
          timeoutRef.current = setTimeout(resolve, delay);
        });

        return execute(fn);
      }
    },
    [attempts, maxAttempts, initialDelay, maxDelay, backoffFactor, reset]
  );

  return {
    execute,
    attempts,
    isRetrying,
    reset,
  };
}
