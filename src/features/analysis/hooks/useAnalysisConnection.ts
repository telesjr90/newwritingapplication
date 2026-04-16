import { useCallback, useEffect } from 'react';
import { setAnalysisStatus, updateAnalysis } from 'src/store/analysisSlice';
import { useAppDispatch } from 'src/store/hooks';

export const useAnalysisConnection = (documentId: string) => {
  const dispatch = useAppDispatch();

  const connect = useCallback(() => {
    const ws = new WebSocket(`ws://localhost:8080/analysis/${documentId}`);

    ws.onmessage = event => {
      const data = JSON.parse(event.data);
      if (data.type === 'progress') {
        dispatch(setAnalysisStatus(data.progress));
      } else if (data.type === 'result') {
        dispatch(updateAnalysis(data.result));
      }
    };

    return () => ws.close();
  }, [documentId, dispatch]);

  useEffect(() => {
    const cleanup = connect();
    return cleanup;
  }, [connect]);
};
