import React, { createContext, useContext, useCallback } from 'react';
import { useStore } from '@/store';
import { AnalysisResult, AnalysisType } from '@/types/analysis';

interface AnalysisContextValue {
  startAnalysis: (projectId: number, type: AnalysisType) => Promise<void>;
  cancelAnalysis: () => void;
  getAnalysisResults: (projectId: number, type?: AnalysisType) => AnalysisResult[];
  getCurrentAnalysis: () => AnalysisResult | null;
  isAnalyzing: boolean;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export const useAnalysis = (): AnalysisContextValue => {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
};

interface AnalysisProviderProps {
  children: React.ReactNode;
}

export const AnalysisProvider: React.FC<AnalysisProviderProps> = ({ children }) => {
  const {
    addAnalysisResult,
    getProjectAnalysis,
    currentAnalysis,
    isAnalyzing,
    setAnalyzing,
    setCurrentAnalysis,
  } = useStore();

  const startAnalysis = useCallback(
    async (projectId: number, type: AnalysisType) => {
      try {
        setAnalyzing(true);

        // Call the appropriate analysis worker based on type
        const result = await window.electron.analysis.analyzeText({
          projectId,
          type,
        });

        // Add the result to the store
        addAnalysisResult(projectId, result);
        setCurrentAnalysis(result);
      } catch (error) {
        console.error('Analysis failed:', error);
        throw error;
      } finally {
        setAnalyzing(false);
      }
    },
    [addAnalysisResult, setAnalyzing, setCurrentAnalysis]
  );

  const cancelAnalysis = useCallback(() => {
    setAnalyzing(false);
  }, [setAnalyzing]);

  const value: AnalysisContextValue = {
    startAnalysis,
    cancelAnalysis,
    getAnalysisResults: getProjectAnalysis,
    getCurrentAnalysis: () => currentAnalysis,
    isAnalyzing,
  };

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}; 