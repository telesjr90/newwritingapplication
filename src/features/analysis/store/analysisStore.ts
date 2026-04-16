import { create } from 'zustand';
import { AnalysisResult, AnalysisType } from '@/features/analysis/types';

interface AnalysisStore {
  analysisResults: Record<number, AnalysisResult[]>;
  currentAnalysis: AnalysisResult | null;
  isAnalyzing: boolean;
  addAnalysisResult: (projectId: number, result: AnalysisResult) => void;
  getProjectAnalysis: (projectId: number, type?: AnalysisType) => AnalysisResult[];
  setAnalyzing: (analyzing: boolean) => void;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
}

export const useAnalysisStore = create<AnalysisStore>((set, get) => ({
  analysisResults: {},
  currentAnalysis: null,
  isAnalyzing: false,

  addAnalysisResult: (projectId, result) => set((state) => ({
    analysisResults: {
      ...state.analysisResults,
      [projectId]: [...(state.analysisResults[projectId] || []), result]
    }
  })),

  getProjectAnalysis: (projectId, type) => {
    const results = get().analysisResults[projectId] || [];
    return type ? results.filter(r => r.type === type) : results;
  },

  setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),

  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis })
}));
