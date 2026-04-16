import { RootState } from '@/store/types';
import { createSelector } from '@reduxjs/toolkit';
import { AnalysisResult, AnalysisType } from '@/features/analysis/types/analysis.types';

// Base Selector
export const selectAnalysisState = (state: RootState) => state.analysis;

// Current Analysis
export const selectCurrentAnalysis = createSelector(
  selectAnalysisState,
  (state) => state.currentAnalysis
);

export const selectIsAnalyzing = createSelector(
  selectAnalysisState,
  (state) => state.isAnalyzing
);

// Analysis Results
export const selectAllAnalyses = createSelector(
  selectAnalysisState,
  (state) => state.analyses
);

export const selectAnalysesByType = (type: AnalysisType) =>
  createSelector(selectAllAnalyses, (analyses) =>
    Object.values(analyses).filter((analysis) => analysis.type === type)
  );

export const selectAnalysisById = (id: string) =>
  createSelector(selectAllAnalyses, (analyses) => analyses[id]);

export const selectActiveAnalyses = createSelector(
  selectAnalysisState,
  (state) => state.activeAnalyses.map(id => state.analyses[id])
);

// Progress and Status
export const selectAnalysisProgress = createSelector(
  selectAnalysisState,
  (state) => state.progress
);

export const selectAnalysisError = createSelector(
  selectAnalysisState,
  (state) => state.error
);

// Services
export const selectAnalysisServices = createSelector(
  selectAnalysisState,
  (state) => state.services
);

export const selectActiveServices = createSelector(
  selectAnalysisServices,
  (services) =>
    Object.entries(services)
      .filter(([_, status]) => status.status === 'ready')
      .map(([id]) => id)
);

// Settings
export const selectAnalysisSettings = createSelector(
  selectAnalysisState,
  (state) => state.settings
);

// Metrics
export const selectAnalysisMetrics = createSelector(
  selectAnalysisState,
  (state) => state.metrics
);

// Recommendations
export const selectPendingRecommendations = createSelector(
  selectAllAnalyses,
  (analyses): Array<{ analysisId: string; recommendation: AnalysisResult['recommendations'][0] }> =>
    Object.entries(analyses).flatMap(([id, analysis]) =>
      (analysis.recommendations || [])
        .filter(rec => !rec.implemented)
        .map(rec => ({ analysisId: id, recommendation: rec }))
    )
);
