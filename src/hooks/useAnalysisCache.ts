import { useState, useCallback } from 'react';
import { AnalysisType, AnalysisResult } from '@/types/analysis';
import { cacheService } from '@/services/cacheService';
import { createLogger } from '@/utils/logger';

const logger = createLogger('hooks:useAnalysisCache');

interface UseAnalysisCacheResult {
  getCachedResult: (text: string, type: AnalysisType) => Promise<AnalysisResult | null>;
  cacheResult: (text: string, result: AnalysisResult) => Promise<void>;
  clearCache: () => Promise<void>;
  isCaching: boolean;
  error: Error | null;
}

export function useAnalysisCache(): UseAnalysisCacheResult {
  const [isCaching, setIsCaching] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getCachedResult = useCallback(async (
    text: string,
    type: AnalysisType
  ): Promise<AnalysisResult | null> => {
    try {
      setError(null);
      return await cacheService.get(text, type);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to get cached result');
      logger.error('Cache retrieval error:', error);
      setError(error);
      return null;
    }
  }, []);

  const cacheResult = useCallback(async (
    text: string,
    result: AnalysisResult
  ): Promise<void> => {
    try {
      setError(null);
      setIsCaching(true);
      await cacheService.set(text, result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to cache result');
      logger.error('Cache storage error:', error);
      setError(error);
    } finally {
      setIsCaching(false);
    }
  }, []);

  const clearCache = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      setIsCaching(true);
      await cacheService.clear();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to clear cache');
      logger.error('Cache clearing error:', error);
      setError(error);
    } finally {
      setIsCaching(false);
    }
  }, []);

  return {
    getCachedResult,
    cacheResult,
    clearCache,
    isCaching,
    error,
  };
} 