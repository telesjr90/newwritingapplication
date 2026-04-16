import { useCallback } from 'react';
import { resetAnalysis } from 'src/store/analysisSlice';
import { useAppDispatch, useAppSelector } from 'src/store/hooks';

export const useAnalysisState = (documentId: string) => {
  const dispatch = useAppDispatch();
  const { results, status, progress } = useAppSelector(state => state.analysis);

  const result = results[documentId];

  const reset = useCallback(() => {
    dispatch(resetAnalysis());
  }, [dispatch]);

  return {
    result,
    status,
    progress,
    reset,
    isLoading: status === 'loading',
    isComplete: status === 'complete',
    hasError: status === 'error',
  };
};
