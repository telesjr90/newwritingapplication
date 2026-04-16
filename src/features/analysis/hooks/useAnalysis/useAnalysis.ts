import { useEffect, useState } from 'react';
import { analyzeText } from '@/hooks/services/analysis/textAnalysis';
import { TextMetrics } from '@/hooks/types';

export function useAnalysis(content: string) {
  const [metrics, setMetrics] = useState<TextMetrics | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const analyze = async () => {
      setIsAnalyzing(true);
      setError(null);

      try {
        const results = await analyzeText(content);
        setMetrics(results);
      } catch (err) {
        console.error('Analysis failed:', err);
        setError('Failed to analyze text');
      } finally {
        setIsAnalyzing(false);
      }
    };

    const debounceTimeout = setTimeout(analyze, 500);
    return () => clearTimeout(debounceTimeout);
  }, [content]);

  return {
    metrics,
    isAnalyzing,
    error,
  };
}
