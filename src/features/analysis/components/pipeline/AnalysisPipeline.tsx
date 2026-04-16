import React from 'react';
import { AnalysisEngine, AnalysisParams, AnalysisResult } from '../../types';

interface AnalysisPipelineProps {
  engine: AnalysisEngine;
  params: AnalysisParams;
  onProgress: (progress: number) => void;
  onComplete: (result: AnalysisResult) => void;
  onError: (error: Error) => void;
}

export const AnalysisPipeline: React.FC<AnalysisPipelineProps> = ({
  engine,
  params,
  onProgress,
  onComplete,
  onError,
}) => {
  React.useEffect(() => {
    let isCancelled = false;

    const runAnalysis = async () => {
      try {
        const result = await engine.analyze(params);
        if (!isCancelled) {
          onComplete(result);
        }
      } catch (err) {
        if (!isCancelled) {
          onError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    };

    runAnalysis();

    return () => {
      isCancelled = true;
      engine.cancel();
    };
  }, [engine, params]);

  return null; // This is now a logic-only component
};
