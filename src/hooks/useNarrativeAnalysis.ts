import { useCallback, useEffect, useState } from 'react';
import { useNarrativeAnalysis } from '@/hooks/providers/NarrativeAnalysisProvider';
import { NarrativeElement, NarrativeAnalysis } from '@/hooks/features/narrativeAnalysisSlice';

interface UseNarrativeAnalysisOptions {
  onAnalysisComplete?: (result: NarrativeAnalysis) => void;
  onAnalysisError?: (error: string) => void;
  autoRefreshInterval?: number;
}

interface UseNarrativeAnalysisResult {
  // Element Operations
  createElement: (element: Omit<NarrativeElement, 'id'>) => void;
  updateElement: (id: string, updates: Partial<NarrativeElement>) => void;
  deleteElement: (id: string) => void;
  updateDevelopment: (id: string, development: Partial<NarrativeElement['development']>) => void;
  connectElements: (sourceId: string, targetId: string, connectionType: NarrativeElement['connections'][0]['type']) => void;
  
  // Analysis Operations
  analyze: (elementId: string, type: NarrativeAnalysis['type']) => Promise<string>;
  cancelAnalysis: (analysisId: string) => Promise<void>;
  
  // Queries
  getElement: (id: string) => NarrativeElement | null;
  getAnalysis: (id: string) => NarrativeAnalysis | null;
  getActiveAnalyses: () => string[];
  getPendingRecommendations: () => Array<NarrativeAnalysis['recommendations'][0] & { analysisId: string }>;
  
  // Status
  isAnalyzing: boolean;
  error: string | null;
  clearError: () => void;
}

export const useNarrativeAnalysis = ({
  onAnalysisComplete,
  onAnalysisError,
  autoRefreshInterval = 0,
}: UseNarrativeAnalysisOptions = {}): UseNarrativeAnalysisResult => {
  const {
    addNarrativeElement,
    updateNarrativeElement,
    removeNarrativeElement,
    updateElementDevelopmentStage,
    addElementConnection,
    startAnalysis,
    cancelAnalysis: cancelAnalysisBase,
    getElement,
    getAnalysisResult,
    getActiveAnalyses,
    getPendingRecommendations,
    isAnalyzing,
    error,
    clearError,
  } = useNarrativeAnalysis();

  const [activeSubscriptions] = useState(new Map<string, () => void>());

  // Element Operations
  const createElement = useCallback((element: Omit<NarrativeElement, 'id'>) => {
    addNarrativeElement(element);
  }, [addNarrativeElement]);

  const updateElement = useCallback((id: string, updates: Partial<NarrativeElement>) => {
    updateNarrativeElement(id, updates);
  }, [updateNarrativeElement]);

  const deleteElement = useCallback((id: string) => {
    removeNarrativeElement(id);
  }, [removeNarrativeElement]);

  const updateDevelopment = useCallback((id: string, development: Partial<NarrativeElement['development']>) => {
    updateElementDevelopmentStage(id, development);
  }, [updateElementDevelopmentStage]);

  const connectElements = useCallback((
    sourceId: string,
    targetId: string,
    connectionType: NarrativeElement['connections'][0]['type']
  ) => {
    addElementConnection(sourceId, {
      elementId: targetId,
      type: connectionType,
      strength: 1,
      description: `Connected ${connectionType}`,
    });
  }, [addElementConnection]);

  // Analysis Operations
  const analyze = useCallback(async (
    elementId: string,
    type: NarrativeAnalysis['type']
  ): Promise<string> => {
    try {
      const analysisId = await startAnalysis(elementId, type);

      // Cleanup previous subscription if it exists
      if (activeSubscriptions.has(analysisId)) {
        activeSubscriptions.get(analysisId)?.();
        activeSubscriptions.delete(analysisId);
      }

      // Subscribe to analysis updates
      const unsubscribe = subscribeToAnalysis(analysisId, (analysis) => {
        if (analysis.status === 'completed') {
          onAnalysisComplete?.(analysis);
          activeSubscriptions.delete(analysisId);
        } else if (analysis.status === 'failed') {
          onAnalysisError?.(analysis.error || 'Analysis failed');
          activeSubscriptions.delete(analysisId);
        }
      });

      activeSubscriptions.set(analysisId, unsubscribe);
      return analysisId;
    } catch (error) {
      onAnalysisError?.(error instanceof Error ? error.message : 'Failed to start analysis');
      throw error;
    }
  }, [startAnalysis, activeSubscriptions, onAnalysisComplete, onAnalysisError]);

  const cancelAnalysis = useCallback(async (analysisId: string) => {
    try {
      await cancelAnalysisBase(analysisId);
      
      // Cleanup subscription
      if (activeSubscriptions.has(analysisId)) {
        activeSubscriptions.get(analysisId)?.();
        activeSubscriptions.delete(analysisId);
      }
    } catch (error) {
      onAnalysisError?.(error instanceof Error ? error.message : 'Failed to cancel analysis');
      throw error;
    }
  }, [cancelAnalysisBase, activeSubscriptions, onAnalysisError]);

  // Auto-refresh active analyses
  useEffect(() => {
    if (!autoRefreshInterval) {return;}

    const interval = setInterval(() => {
      const activeAnalyses = getActiveAnalyses();
      activeAnalyses.forEach(analysisId => {
        const analysis = getAnalysisResult(analysisId);
        if (analysis) {
          if (analysis.status === 'completed') {
            onAnalysisComplete?.(analysis);
          } else if (analysis.status === 'failed') {
            onAnalysisError?.(analysis.error || 'Analysis failed');
          }
        }
      });
    }, autoRefreshInterval);

    return () => clearInterval(interval);
  }, [autoRefreshInterval, getActiveAnalyses, getAnalysisResult, onAnalysisComplete, onAnalysisError]);

  // Cleanup subscriptions on unmount
  useEffect(() => {
    return () => {
      activeSubscriptions.forEach(unsubscribe => unsubscribe());
      activeSubscriptions.clear();
    };
  }, [activeSubscriptions]);

  return {
    // Element Operations
    createElement,
    updateElement,
    deleteElement,
    updateDevelopment,
    connectElements,
    
    // Analysis Operations
    analyze,
    cancelAnalysis,
    
    // Queries
    getElement,
    getAnalysis: getAnalysisResult,
    getActiveAnalyses,
    getPendingRecommendations,
    
    // Status
    isAnalyzing,
    error,
    clearError,
  };
}; 
