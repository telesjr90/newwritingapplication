import { create } from 'zustand';

interface AnalysisState {
  isAnalyzing: boolean;
  progress: number;
  results: any | null;
  error: string | null;
  startAnalysis: () => void;
  setProgress: (progress: number) => void;
  setResults: (results: any) => void;
  setError: (error: string | null) => void;
  stopAnalysis: () => void;
}

const useAnalysisStore = create<AnalysisState>(set => ({
  isAnalyzing: false,
  progress: 0,
  results: null,
  error: null,
  startAnalysis: () => set({ isAnalyzing: true, progress: 0, error: null }),
  setProgress: progress => set({ progress }),
  setResults: results => set({ results, isAnalyzing: false, progress: 100 }),
  setError: error => set({ error, isAnalyzing: false }),
  stopAnalysis: () => set({ isAnalyzing: false, progress: 0 }),
}));

export default useAnalysisStore;
