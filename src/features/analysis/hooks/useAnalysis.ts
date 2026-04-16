import type { AnalysisError, AnalysisResults } from '@/store/types';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuidv4 } from 'uuid';
import {
    cancelAnalysis,
    setError,
    setResults,
    startAnalysis,
    updateProgress,
    updateSettings,
} from '@/features/analysis/store/analysisSlice';
import {
    selectAnalysisProgress,
    selectAnalysisServices,
    selectAnalysisSettings,
    selectCurrentAnalysis,
    selectCurrentError,
    selectCurrentResults,
    selectIsAnalyzing,
} from '@/features/analysis/store/selectors';
import type { AnalysisProps, AnalysisSettings } from '@/features/analysis/types';

export const useAnalysis = (props: AnalysisProps) => {
  const dispatch = useDispatch();
  const currentAnalysis = useSelector(selectCurrentAnalysis);
  const progress = useSelector(selectAnalysisProgress);
  const results = useSelector(selectCurrentResults);
  const error = useSelector(selectCurrentError);
  const services = useSelector(selectAnalysisServices);
  const settings = useSelector(selectAnalysisSettings);
  const isAnalyzing = useSelector(selectIsAnalyzing);

  const handleAnalyze = useCallback(async () => {
    const analysisId = uuidv4();
    dispatch(startAnalysis(analysisId));

    try {
      // Simulated analysis process - replace with actual API calls
      for (let i = 0; i <= 100; i += 20) {
        await new Promise(resolve => setTimeout(resolve, 500));
        dispatch(updateProgress({
          overall: i,
          stage: i < 100 ? 'processing' : 'finalizing',
          details: `Processing text... ${i}%`,
        }));
      }

      const mockResults: AnalysisResults = {
        id: analysisId,
        timestamp: Date.now(),
        content: {
          text: props.content,
          annotations: [],
          metadata: {},
        },
        metrics: {
          processingTime: 2500,
          tokenCount: props.content.split(/\s+/).length,
          entityCount: 0,
        },
      };

      dispatch(setResults({ id: analysisId, results: mockResults }));
      props.onAnalysisComplete?.(mockResults);
    } catch (err) {
      const analysisError: AnalysisError = {
        code: 'ANALYSIS_FAILED',
        message: err instanceof Error ? err.message : 'Analysis failed',
        timestamp: Date.now(),
        recoverable: true,
      };
      dispatch(setError({ id: analysisId, error: analysisError }));
      props.onError?.(analysisError);
    }
  }, [dispatch, props]);

  const handleCancel = useCallback(() => {
    dispatch(cancelAnalysis());
  }, [dispatch]);

  const handleUpdateSettings = useCallback((newSettings: Partial<AnalysisSettings>) => {
    dispatch(updateSettings(newSettings));
  }, [dispatch]);

  return {
    currentAnalysis,
    progress,
    results,
    error,
    services,
    settings,
    isAnalyzing,
    onAnalyze: handleAnalyze,
    onCancel: handleCancel,
    onUpdateSettings: handleUpdateSettings,
  };
};
