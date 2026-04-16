import { createAction } from '@reduxjs/toolkit';
import { AnalysisProgress, AnalysisResult, AnalysisSettings, AnalysisType, NLPServiceStatus } from '@/features/analysis/types/analysis.types';

// Analysis Flow Actions
export const startAnalysis = createAction<{
  type: AnalysisType;
  metadata?: Record<string, any>;
}>('analysis/startAnalysis');

export const updateProgress = createAction<AnalysisProgress>('analysis/updateProgress');

export const completeAnalysis = createAction<{
  id: string;
  results: AnalysisResult;
}>('analysis/completeAnalysis');

export const cancelAnalysis = createAction('analysis/cancelAnalysis');

export const setError = createAction<string>('analysis/setError');

// Results Management
export const addResult = createAction<AnalysisResult>('analysis/addResult');

export const updateResult = createAction<{
  id: string;
  updates: Partial<AnalysisResult>;
}>('analysis/updateResult');

export const clearResults = createAction('analysis/clearResults');

// Settings and Services
export const updateSettings = createAction<Partial<AnalysisSettings>>('analysis/updateSettings');

export const updateServiceStatus = createAction<{
  id: string;
  status: NLPServiceStatus;
}>('analysis/updateServiceStatus');

// Recommendations
export const implementRecommendation = createAction<{
  analysisId: string;
  recommendationIndex: number;
}>('analysis/implementRecommendation');

// Metrics
export const updateMetrics = createAction('analysis/updateMetrics');
