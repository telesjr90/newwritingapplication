import { useCallback, useEffect, useState } from 'react';
import {
  AnalysisRequest,
  AnalysisUpdate,
  dramaticaAnalysisApi,
} from '../services/dramaticaAnalysis';
import { AnalysisResult } from '../types/analysis';
import { GraphData } from '../types/visualization';
import { transformAnalysisForVisualization } from '../utils/dramaticaTransformations';
import { createLogger, logger } from '../utils/logger';
import { useDramaticaWebSocket } from './useDramaticaWebSocket';

const logger = createLogger('hooks:useDramaticaAnalysis');

interface UseDramaticaAnalysisOptions {
  autoAnalyze?: boolean;
  pollInterval?: number;
  onStatusChange?: (status: string, progress: number) => void;
  onError?: (error: Error) => void;
  onComplete?: (result: AnalysisResult) => void;
}

interface UseDramaticaAnalysisState {
  isAnalyzing: boolean;
  progress: number;
  status: 'idle' | 'pending' | 'processing' | 'completed' | 'error';
  analysisId: string | null;
  result: AnalysisResult | null;
  error: Error | null;
  networkData: GraphData | null;
  themeData: any | null;
  beliefData: any | null;
}

export function useDramaticaAnalysis(
  initialText: string = '',
  options: UseDramaticaAnalysisOptions = {}
) {
  const [text, setText] = useState(initialText);
  const [state, setState] = useState<UseDramaticaAnalysisState>({
    isAnalyzing: false,
    progress: 0,
    status: 'idle',
    analysisId: null,
    result: null,
    error: null,
    networkData: null,
    themeData: null,
    beliefData: null,
  });

  const { autoAnalyze = false, pollInterval = 5000, onStatusChange, onError, onComplete } = options;

  // Update status from WebSocket
  const handleAnalysisUpdate = useCallback(
    (update: AnalysisUpdate) => {
      setState(prev => ({
        ...prev,
        status: update.status,
        progress: update.progress,
        error: update.error ? new Error(update.error) : null,
        result:
          update.status === 'completed'
            ? {
                ...prev.result,
                ...update.partialResults,
              }
            : prev.result,
      }));

      onStatusChange?.(update.status, update.progress);

      if (update.status === 'error' && update.error) {
        onError?.(new Error(update.error));
      }
    },
    [onStatusChange, onError]
  );

  // WebSocket connection for real-time updates
  const { connected: wsConnected } = useDramaticaWebSocket({
    analysisId: state.analysisId || undefined,
    onUpdate: handleAnalysisUpdate,
    onError: error => {
      setState(prev => ({ ...prev, error }));
      onError?.(error);
    },
    onComplete: async () => {
      try {
        if (state.analysisId) {
          const result = await dramaticaAnalysisApi.getAnalysisResults(state.analysisId);
          const visualizationData = transformAnalysisForVisualization(result);

          setState(prev => ({
            ...prev,
            isAnalyzing: false,
            status: 'completed',
            progress: 100,
            result,
            networkData: visualizationData.networkData,
            themeData: visualizationData.themeData,
            beliefData: visualizationData.beliefData,
          }));

          onComplete?.(result);
        }
      } catch (error) {
        setState(prev => ({
          ...prev,
          isAnalyzing: false,
          status: 'error',
          error: error as Error,
        }));
        onError?.(error as Error);
      }
    },
  });

  // Polling fallback for status updates
  useEffect(() => {
    if (
      !state.analysisId ||
      state.status === 'completed' ||
      state.status === 'error' ||
      wsConnected
    ) {
      return;
    }

    const intervalId = setInterval(async () => {
      try {
        const statusResponse = await dramaticaAnalysisApi.checkAnalysisStatus(state.analysisId!);

        setState(prev => ({
          ...prev,
          status: statusResponse.status,
          progress: statusResponse.progress,
        }));

        onStatusChange?.(statusResponse.status, statusResponse.progress);

        if (statusResponse.status === 'completed') {
          clearInterval(intervalId);

          const result = await dramaticaAnalysisApi.getAnalysisResults(state.analysisId!);
          const visualizationData = transformAnalysisForVisualization(result);

          setState(prev => ({
            ...prev,
            isAnalyzing: false,
            status: 'completed',
            progress: 100,
            result,
            networkData: visualizationData.networkData,
            themeData: visualizationData.themeData,
            beliefData: visualizationData.beliefData,
          }));

          onComplete?.(result);
        } else if (statusResponse.status === 'error') {
          clearInterval(intervalId);
          const error = new Error('Analysis failed');

          setState(prev => ({
            ...prev,
            isAnalyzing: false,
            status: 'error',
            error,
          }));

          onError?.(error);
        }
      } catch (error) {
        logger.error('Error polling analysis status', error as Error);
      }
    }, pollInterval);

    return () => clearInterval(intervalId);
  }, [
    state.analysisId,
    state.status,
    wsConnected,
    pollInterval,
    onStatusChange,
    onComplete,
    onError,
  ]);

  // Start analysis method
  const analyzeText = useCallback(
    async (textToAnalyze: string, analysisOptions?: AnalysisRequest['options']) => {
      try {
        setState(prev => ({
          ...prev,
          isAnalyzing: true,
          status: 'pending',
          progress: 0,
          error: null,
        }));

        const request: AnalysisRequest = {
          text: textToAnalyze,
          options: analysisOptions,
        };

        // Track retry attempts
        let retryCount = 0;
        const maxRetries = 3;

        const submitWithRetry = async (): Promise<AnalysisResponse> => {
          try {
            return await dramaticaAnalysisApi.submitAnalysis(request);
          } catch (err) {
            // Only retry for network errors, not validation errors
            if (err.isNetworkError && retryCount < maxRetries) {
              retryCount++;
              logger.warn(`Retrying analysis submission (${retryCount}/${maxRetries})`);
              // Exponential backoff
              await new Promise(r => setTimeout(r, 1000 * Math.pow(2, retryCount)));
              return submitWithRetry();
            }
            throw err;
          }
        };

        const response = await submitWithRetry();
        setState(prev => ({
          ...prev,
          analysisId: response.id,
          status: response.status,
          progress: response.progress || 0,
        }));

        onStatusChange?.(response.status, response.progress || 0);

        return response.id;
      } catch (error) {
        setState(prev => ({
          ...prev,
          isAnalyzing: false,
          status: 'error',
          error: error as Error,
        }));

        onError?.(error as Error);
        throw error;
      }
    },
    [onStatusChange, onError]
  );

  // Cancel analysis method
  const cancelAnalysis = useCallback(async () => {
    if (state.analysisId && state.status !== 'completed' && state.status !== 'error') {
      try {
        await dramaticaAnalysisApi.cancelAnalysis(state.analysisId);
        setState(prev => ({
          ...prev,
          isAnalyzing: false,
          status: 'idle',
        }));
      } catch (error) {
        logger.error('Error canceling analysis', error as Error);
      }
    }
  }, [state.analysisId, state.status]);

  // Auto-analyze effect
  useEffect(() => {
    if (autoAnalyze && text && !state.isAnalyzing && state.status === 'idle') {
      analyzeText(text);
    }
  }, [autoAnalyze, text, state.isAnalyzing, state.status, analyzeText]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (state.isAnalyzing) {
        cancelAnalysis();
      }
    };
  }, [state.isAnalyzing, cancelAnalysis]);

  return {
    // State
    text,
    isAnalyzing: state.isAnalyzing,
    progress: state.progress,
    status: state.status,
    analysisId: state.analysisId,
    result: state.result,
    error: state.error,

    // Visualization data
    networkData: state.networkData,
    themeData: state.themeData,
    beliefData: state.beliefData,

    // Methods
    setText,
    analyzeText,
    cancelAnalysis,
  };
}
