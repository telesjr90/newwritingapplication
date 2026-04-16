import { useCallback, useEffect, useState } from 'react';
import { AnalysisResult, AnalysisType } from '@/hooks/types/analysis';
import { analysisCache } from '@/hooks/utils/analysisCache';
import { useDebounce } from '@/hooks/useDebounce';
import { useWebWorker } from '@/hooks/useWebWorker';

interface AnalysisProgress {
  percentage: number;
  stage: string;
  isComplete: boolean;
}

interface AnalysisOptions {
  debounceMs?: number;
  useCache?: boolean;
  segment?: string;
}

export function useRealTimeAnalysis<T extends AnalysisResult>(
  type: AnalysisType,
  documentId: string,
  content: string,
  options: AnalysisOptions = {}
) {
  const {
    debounceMs = 1000,
    useCache = true,
    segment,
  } = options;

  const [result, setResult] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [progress, setProgress] = useState<AnalysisProgress>({
    percentage: 0,
    stage: 'Initializing',
    isComplete: false,
  });

  const debouncedContent = useDebounce(content, debounceMs);
  const worker = useWebWorker();

  const performAnalysis = useCallback(async () => {
    if (!debouncedContent) {
      setResult(null);
      setProgress({ percentage: 0, stage: 'Waiting', isComplete: false });
      return;
    }

    try {
      // Check cache first
      if (useCache) {
        const cached = analysisCache.get<T>(type, documentId, segment);
        if (cached) {
          setResult(cached);
          setProgress({ percentage: 100, stage: 'Completed', isComplete: true });
          return;
        }
      }

      setProgress({ percentage: 10, stage: 'Starting analysis', isComplete: false });

      // Perform analysis in web worker
      const analysisResult = await worker.postMessage({
        type: 'analyze',
        payload: {
          type,
          content: debouncedContent,
          documentId,
          segment,
        },
      });

      // Update progress as we receive updates
      worker.onMessage((message) => {
        if (message.type === 'progress') {
          setProgress({
            percentage: message.payload.percentage,
            stage: message.payload.stage,
            isComplete: false,
          });
        }
      });

      setResult(analysisResult as T);
      setProgress({ percentage: 100, stage: 'Completed', isComplete: true });

      // Cache the result
      if (useCache) {
        analysisCache.set(type, documentId, analysisResult, segment);
      }

    } catch (err) {
      setError(err instanceof Error ? err : new Error('Analysis failed'));
      setProgress({ percentage: 0, stage: 'Error', isComplete: false });
    }
  }, [debouncedContent, documentId, segment, type, useCache, worker]);

  useEffect(() => {
    performAnalysis();
  }, [performAnalysis]);

  const cancelAnalysis = useCallback(() => {
    worker.terminate();
    setProgress({ percentage: 0, stage: 'Cancelled', isComplete: false });
  }, [worker]);

  return {
    result,
    error,
    progress,
    cancelAnalysis,
    isLoading: progress.percentage > 0 && !progress.isComplete,
  };
}
