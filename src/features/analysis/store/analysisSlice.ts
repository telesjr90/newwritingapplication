import * as actions from '@/features/analysis/store/actions';
import type { AnalysisSettings, AnalysisState } from '@/features/analysis/types/analysis.types';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialSettings: AnalysisSettings = {
  selectedService: 'stanza',
  autoAnalyze: false,
  analysisDepth: 'basic',
  includedAnalyses: ['sentiment', 'entities', 'syntax'],
};

const initialState: AnalysisState = {
  currentAnalysis: null,
  analyses: {},
  activeAnalyses: [],
  progress: {
    overall: 0,
    stage: 'idle',
    details: '',
  },
  metrics: {
    totalAnalyses: 0,
    analysesByType: {
      character: 0,
      narrative: 0,
      text: 0,
    },
    completionRate: 0,
    averageConfidence: 0,
    recommendationImplementationRate: 0,
  },
  services: {},
  settings: initialSettings,
  error: null,
  isAnalyzing: false,
};

export const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    setAnalysisResult: (state, action: PayloadAction<AnalysisResult>) => {
      state.result = action.payload;
    },
    setAnalyzing: (state, action: PayloadAction<boolean>) => {
      state.isAnalyzing = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Analysis Flow
      .addCase(actions.startAnalysis, (state, action) => {
        state.isAnalyzing = true;
        state.error = null;
        state.progress = {
          overall: 0,
          stage: 'preparing',
          details: 'Initializing analysis...',
        };
      })
      .addCase(actions.updateProgress, (state, action) => {
        state.progress = action.payload;
      })
      .addCase(actions.completeAnalysis, (state, action) => {
        const { id, results } = action.payload;
        state.analyses[id] = results;
        state.currentAnalysis = null;
        state.isAnalyzing = false;
        state.activeAnalyses = state.activeAnalyses.filter(aid => aid !== id);
        state.progress = {
          overall: 100,
          stage: 'completed',
          details: 'Analysis complete',
        };
        state.metrics.totalAnalyses++;
        state.metrics.analysesByType[results.type]++;
      })
      .addCase(actions.cancelAnalysis, (state) => {
        state.currentAnalysis = null;
        state.isAnalyzing = false;
        state.progress = {
          overall: 0,
          stage: 'idle',
          details: '',
        };
      })
      .addCase(actions.setError, (state, action) => {
        state.error = action.payload;
        state.isAnalyzing = false;
        state.progress = {
          overall: 0,
          stage: 'error',
          details: action.payload,
        };
      })
      // Results Management
      .addCase(actions.addResult, (state, action) => {
        state.analyses[action.payload.id] = action.payload;
        state.metrics.totalAnalyses++;
        state.metrics.analysesByType[action.payload.type]++;
      })
      .addCase(actions.updateResult, (state, action) => {
        const { id, updates } = action.payload;
        if (state.analyses[id]) {
          state.analyses[id] = { ...state.analyses[id], ...updates };
        }
      })
      .addCase(actions.clearResults, (state) => {
        state.analyses = {};
        state.currentAnalysis = null;
        state.activeAnalyses = [];
        state.error = null;
        state.progress = {
          overall: 0,
          stage: 'idle',
          details: '',
        };
        state.metrics = {
          ...state.metrics,
          totalAnalyses: 0,
          analysesByType: {
            character: 0,
            narrative: 0,
            text: 0,
          },
        };
      })
      // Settings and Services
      .addCase(actions.updateSettings, (state, action) => {
        state.settings = {
          ...state.settings,
          ...action.payload,
        };
      })
      .addCase(actions.updateServiceStatus, (state, action) => {
        const { id, status } = action.payload;
        state.services[id] = status;
      })
      // Recommendations
      .addCase(actions.implementRecommendation, (state, action) => {
        const { analysisId, recommendationIndex } = action.payload;
        const analysis = state.analyses[analysisId];
        if (analysis?.recommendations?.[recommendationIndex]) {
          analysis.recommendations[recommendationIndex].implemented = true;
        }
      })
      // Metrics
      .addCase(actions.updateMetrics, (state) => {
        const analyses = Object.values(state.analyses);
        const completedAnalyses = analyses.filter(a => a.status === 'completed');
        const totalConfidence = analyses.reduce((sum, a) =>
          sum + (a.findings?.reduce((s, f) => s + f.confidence, 0) || 0), 0);
        const totalRecommendations = analyses.reduce((sum, a) =>
          sum + (a.recommendations?.length || 0), 0);
        const implementedRecommendations = analyses.reduce((sum, a) =>
          sum + (a.recommendations?.filter(r => r.implemented)?.length || 0), 0);

        state.metrics = {
          ...state.metrics,
          completionRate: analyses.length > 0 ? completedAnalyses.length / analyses.length : 0,
          averageConfidence: analyses.length > 0 ? totalConfidence / analyses.length : 0,
          recommendationImplementationRate: totalRecommendations > 0 ?
            implementedRecommendations / totalRecommendations : 0,
        };
      });
  },
});

export const { setAnalysisResult, setAnalyzing, setError } = analysisSlice.actions;

export default analysisSlice.reducer;
