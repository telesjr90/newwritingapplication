import { StateCreator } from 'zustand';
import { AnalysisResult, AnalysisType } from '@/types/analysis';
import { AnalysisModel } from '@/db/models/Analysis';

export interface AnalysisSlice {
  analysisResults: AnalysisResult[];
  currentAnalysis: AnalysisResult | null;
  loadAnalysisResults: (projectId: number, type?: AnalysisType) => Promise<void>;
  createAnalysis: (data: Omit<AnalysisResult, 'id'>) => Promise<void>;
  updateAnalysis: (id: number, data: Partial<AnalysisResult>) => Promise<void>;
  deleteAnalysis: (id: number) => Promise<void>;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
  clearAnalysisResults: () => void;
}

export const createAnalysisSlice: StateCreator<AnalysisSlice> = (set, get) => ({
  analysisResults: [],
  currentAnalysis: null,

  loadAnalysisResults: async (projectId, type) => {
    try {
      const results = await AnalysisModel.findByProject(projectId, type);
      set({ analysisResults: results });
    } catch (error) {
      console.error('Failed to load analysis results:', error);
      throw error;
    }
  },

  createAnalysis: async (data) => {
    try {
      const analysis = await AnalysisModel.create(data);
      set((state) => ({
        analysisResults: [...state.analysisResults, analysis],
        currentAnalysis: analysis,
      }));
    } catch (error) {
      console.error('Failed to create analysis:', error);
      throw error;
    }
  },

  updateAnalysis: async (id, data) => {
    try {
      const updatedAnalysis = await AnalysisModel.update(id, data);
      set((state) => ({
        analysisResults: state.analysisResults.map((a) =>
          a.id === id ? updatedAnalysis : a
        ),
        currentAnalysis:
          state.currentAnalysis?.id === id
            ? updatedAnalysis
            : state.currentAnalysis,
      }));
    } catch (error) {
      console.error('Failed to update analysis:', error);
      throw error;
    }
  },

  deleteAnalysis: async (id) => {
    try {
      await AnalysisModel.delete(id);
      set((state) => ({
        analysisResults: state.analysisResults.filter((a) => a.id !== id),
        currentAnalysis:
          state.currentAnalysis?.id === id ? null : state.currentAnalysis,
      }));
    } catch (error) {
      console.error('Failed to delete analysis:', error);
      throw error;
    }
  },

  setCurrentAnalysis: (analysis) => {
    set({ currentAnalysis: analysis });
  },

  clearAnalysisResults: () => {
    set({ analysisResults: [], currentAnalysis: null });
  },
}); 