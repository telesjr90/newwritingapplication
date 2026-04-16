'use strict';
import type { AnalysisResult } from '@/types';
import React, { createContext, useContext, useReducer } from 'react';

interface AnalysisState {
  status: 'idle' | 'loading' | 'success' | 'error';
  results: AnalysisResult | null;
  error: string | null;
  progress: number;
}

type AnalysisAction =
  | { type: 'START_ANALYSIS' }
  | { type: 'ANALYSIS_SUCCESS'; payload: AnalysisResult }
  | { type: 'ANALYSIS_ERROR'; payload: string }
  | { type: 'UPDATE_PROGRESS'; payload: number }
  | { type: 'RESET_ANALYSIS' };

const initialState: AnalysisState = {
  status: 'idle',
  results: null,
  error: null,
  progress: 0,
};

function analysisReducer(state: AnalysisState, action: AnalysisAction): AnalysisState {
  switch (action.type) {
    case 'START_ANALYSIS':
      return {
        ...state,
        status: 'loading',
        error: null,
        progress: 0,
      };
    case 'ANALYSIS_SUCCESS':
      return {
        ...state,
        status: 'success',
        results: action.payload,
        error: null,
        progress: 100,
      };
    case 'ANALYSIS_ERROR':
      return {
        ...state,
        status: 'error',
        error: action.payload,
        progress: 0,
      };
    case 'UPDATE_PROGRESS':
      return {
        ...state,
        progress: action.payload,
      };
    case 'RESET_ANALYSIS':
      return initialState;
    default:
      return state;
  }
}

type AnalysisContextType = {
  state: AnalysisState;
  dispatch: React.Dispatch<AnalysisAction>;
};

const AnalysisContext = createContext<AnalysisContextType | null>(null);

export const useAnalysis = (): AnalysisContextType => {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
};

interface AnalysisProviderProps {
  children: React.ReactNode;
}

export const AnalysisProvider = ({ children }: AnalysisProviderProps): JSX.Element => {
  const [state, dispatch] = useReducer(analysisReducer, initialState);
  return React.createElement(AnalysisContext.Provider, { value: { state, dispatch } }, children);
};
