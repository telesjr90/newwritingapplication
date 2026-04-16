import * as React from 'react';
import { DramaticaEngine } from '@/features/ai/contexts/services/DramaticaEngine';
import {
  AnalysisError,
  AnalysisProgress,
  AnalysisRequest,
  AnalysisResponse,
  DramaticaAnalysis,
} from '@/features/ai/contexts/types';

interface DramaticaState {
  analysis: DramaticaAnalysis | null;
  progress: AnalysisProgress;
  error: AnalysisError | null;
  isAnalyzing: boolean;
}

type DramaticaAction =
  | { type: 'START_ANALYSIS' }
  | { type: 'ANALYSIS_PROGRESS'; payload: AnalysisProgress }
  | { type: 'ANALYSIS_COMPLETE'; payload: AnalysisResponse }
  | { type: 'ANALYSIS_ERROR'; payload: AnalysisError }
  | { type: 'CLEAR_ANALYSIS' };

interface DramaticaContextType {
  state: DramaticaState;
  analyze: (request: AnalysisRequest) => Promise<void>;
  clearAnalysis: () => void;
}

const initialState: DramaticaState = {
  analysis: null,
  progress: {
    stage: 'initializing',
    percent: 0,
    currentTask: 'Initializing analysis',
  },
  error: null,
  isAnalyzing: false,
};

function dramaticaReducer(
  state: DramaticaState,
  action: DramaticaAction
): DramaticaState {
  switch (action.type) {
    case 'START_ANALYSIS':
      return {
        ...state,
        isAnalyzing: true,
        error: null,
        progress: {
          stage: 'initializing',
          percent: 0,
          currentTask: 'Initializing analysis',
        },
      };

    case 'ANALYSIS_PROGRESS':
      return {
        ...state,
        progress: action.payload,
      };

    case 'ANALYSIS_COMPLETE':
      return {
        ...state,
        isAnalyzing: false,
        analysis: action.payload.analysis,
        progress: action.payload.progress,
        error: action.payload.error || null,
      };

    case 'ANALYSIS_ERROR':
      return {
        ...state,
        isAnalyzing: false,
        error: action.payload,
        progress: {
          stage: 'error',
          percent: 0,
          currentTask: action.payload.message,
        },
      };

    case 'CLEAR_ANALYSIS':
      return initialState;

    default:
      return state;
  }
}

const DramaticaContext = React.createContext<DramaticaContextType | undefined>(
  undefined
);

interface DramaticaProviderProps {
  children: React.ReactNode;
}

export function DramaticaProvider({ children }: DramaticaProviderProps) {
  const [state, dispatch] = React.useReducer(dramaticaReducer, initialState);
  const dramaticaEngine = new DramaticaEngine();

  const analyze = async (request: AnalysisRequest) => {
    try {
      dispatch({ type: 'START_ANALYSIS' });

      const response = await dramaticaEngine.analyze(request);

      if (response.error) {
        dispatch({ type: 'ANALYSIS_ERROR', payload: response.error });
        return;
      }

      dispatch({ type: 'ANALYSIS_COMPLETE', payload: response });
    } catch (error) {
      const analysisError =
        error instanceof Error ? error : new Error('Unknown error occurred');
      dispatch({
        type: 'ANALYSIS_ERROR',
        payload: {
          code: 'ANALYSIS_FAILED',
          message: analysisError.message,
          details: analysisError,
          timestamp: new Date().toISOString(),
        },
      });
    }
  };

  const clearAnalysis = () => {
    dispatch({ type: 'CLEAR_ANALYSIS' });
  };

  return (
    <DramaticaContext.Provider
      value={{
        state,
        analyze,
        clearAnalysis,
      }}
    >
      {children}
    </DramaticaContext.Provider>
  );
}

export function useDramatica() {
  const context = React.useContext(DramaticaContext);
  if (context === undefined) {
    throw new Error('useDramatica must be used within a DramaticaProvider');
  }
  return context;
}
