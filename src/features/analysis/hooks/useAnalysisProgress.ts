import { useRecoilState, useRecoilValue } from 'recoil';
import { analysisProgressState, analysisStatusState } from '@/features/analysis/hooks/store/analysis/analysisAtoms';
import { systemHealthSelector } from '@/features/analysis/hooks/store/analysis/analysisSelectors';

export interface AnalysisProgress {
  stage: number;
  details?: string;
  error?: string;
  isComplete: boolean;
}

export const useAnalysisProgress = () => {
  const [progress, setProgress] = useRecoilState(analysisProgressState);
  const [status, setStatus] = useRecoilState(analysisStatusState);
  const health = useRecoilValue(systemHealthSelector);

  const updateProgress = (newProgress: Partial<AnalysisProgress>) => {
    setProgress(prev => ({
      ...prev,
      ...newProgress,
      lastUpdated: Date.now()
    }));
  };

  const updateStatus = (error?: string) => {
    setStatus(prev => ({
      ...prev,
      error,
      lastUpdated: Date.now()
    }));
  };

  const resetProgress = () => {
    setProgress({
      stage: 0,
      details: undefined,
      error: undefined,
      isComplete: false,
      lastUpdated: Date.now()
    });
    setStatus({
      error: undefined,
      lastUpdated: Date.now()
    });
  };

  return {
    progress,
    status,
    health,
    updateProgress,
    updateStatus,
    resetProgress,
    isHealthy: health.healthy,
    isComplete: progress?.isComplete || false,
    hasError: !!status.error,
    currentStage: progress?.stage || 0
  };
};
