import { styleMetrics } from '@/hooks/services/analysis/styleMetrics';
import debounce from 'lodash/debounce';
import { useCallback, useEffect, useState } from 'react';

interface UseStyleMetricsOptions {
  documentId: string;
  content: string;
  autoAnalyze?: boolean;
  analysisInterval?: number;
}

interface StyleMetricsState {
  basicMetrics: {
    wordCount: number;
    sentenceCount: number;
    averageWordsPerSentence: number;
    lexicalDensity: number;
    readabilityScores: {
      fleschKincaid: number;
    };
    clauseAnalysis: {
      simpleCount: number;
      complexCount: number;
      compoundCount: number;
    };
    subordinationIndex: number;
  };
  stylometricMetrics: {
    sentenceVariation: number;
    punctuationDensity: number;
    functionWordRatio: number;
    vocabularyComplexity: number;
  };
  pacing: {
    fastPaced: number;
    mediumPaced: number;
    slowPaced: number;
  };
}

interface UseStyleMetricsResult {
  metrics: StyleMetricsState | null;
  isLoading: boolean;
  error: Error | null;
  analyze: () => Promise<void>;
}

export const useStyleMetrics = ({
  content,
  autoAnalyze = true,
  analysisInterval = 1000,
}: Omit<UseStyleMetricsOptions, 'documentId'>): UseStyleMetricsResult => {
  const [metrics, setMetrics] = useState<StyleMetricsState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const analyze = useCallback(async (): Promise<void> => {
    if (!content) {
      setMetrics(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await styleMetrics.analyze(content);
      setMetrics(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error analyzing style metrics'));
      setMetrics(null);
    } finally {
      setIsLoading(false);
    }
  }, [content]);

  // Create a debounced version of analyze
  const debouncedAnalyze = useCallback(debounce(analyze, analysisInterval), [
    analyze,
    analysisInterval,
  ]);

  useEffect(() => {
    if (autoAnalyze) {
      debouncedAnalyze();
    }

    return (): void => {
      debouncedAnalyze.cancel();
    };
  }, [debouncedAnalyze, autoAnalyze]);

  return {
    metrics,
    isLoading,
    error,
    analyze,
  };
};
