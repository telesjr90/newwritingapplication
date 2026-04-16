import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/analysis/store/store';

// Types
export interface NarrativeElement {
  id: string;
  type: 'plot' | 'theme' | 'setting' | 'conflict' | 'symbolism';
  name: string;
  description: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  connections: Array<{
    elementId: string;
    type: 'supports' | 'contrasts' | 'develops' | 'mirrors' | 'foreshadows';
    strength: number;
    description: string;
  }>;
  development: {
    stages: Array<{
      name: string;
      description: string;
      completed: boolean;
      timestamp?: number;
    }>;
    progress: number;
  };
  metadata: Record<string, any>;
}

export interface NarrativeAnalysis {
  id: string;
  elementId: string;
  type: 'structure' | 'pacing' | 'coherence' | 'impact' | 'symbolism';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  findings: Array<{
    aspect: string;
    observation: string;
    evidence: string[];
    significance: number;
  }>;
  recommendations: Array<{
    description: string;
    priority: 'low' | 'medium' | 'high';
    impact: string;
    implemented: boolean;
  }>;
  startTime: number;
  endTime?: number;
  duration?: number;
  error?: string;
  metadata: Record<string, any>;
}

export interface NarrativeMetrics {
  totalElements: number;
  elementsByType: Record<NarrativeElement['type'], number>;
  averageConnections: number;
  developmentProgress: number;
  analysisCompletionRate: number;
  recommendationImplementationRate: number;
}

export interface NarrativeAnalysisState {
  elements: Record<string, NarrativeElement>;
  analyses: Record<string, NarrativeAnalysis>;
  activeAnalyses: string[];
  metrics: NarrativeMetrics;
  error: string | null;
  isAnalyzing: boolean;
}

// Initial state
const initialState: NarrativeAnalysisState = {
  elements: {},
  analyses: {},
  activeAnalyses: [],
  metrics: {
    totalElements: 0,
    elementsByType: {
      plot: 0,
      theme: 0,
      setting: 0,
      conflict: 0,
      symbolism: 0,
    },
    averageConnections: 0,
    developmentProgress: 0,
    analysisCompletionRate: 0,
    recommendationImplementationRate: 0,
  },
  error: null,
  isAnalyzing: false,
};

// Async thunks
export const startNarrativeAnalysis = createAsyncThunk(
  'narrativeAnalysis/startAnalysis',
  async (
    {
      elementId,
      type,
      metadata,
    }: {
      elementId: string;
      type: NarrativeAnalysis['type'];
      metadata?: Record<string, any>;
    },
    { rejectWithValue }
  ) => {
    try {
      const id = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return {
        id,
        elementId,
        type,
        startTime: Date.now(),
        metadata: metadata || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start narrative analysis');
    }
  }
);

export const updateNarrativeAnalysis = createAsyncThunk(
  'narrativeAnalysis/updateAnalysis',
  async (
    {
      id,
      status,
      findings,
      recommendations,
      error,
    }: {
      id: string;
      status: NarrativeAnalysis['status'];
      findings?: NarrativeAnalysis['findings'];
      recommendations?: NarrativeAnalysis['recommendations'];
      error?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      return {
        id,
        status,
        findings,
        recommendations,
        error,
        timestamp: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update narrative analysis');
    }
  }
);

// Slice
const narrativeAnalysisSlice = createSlice({
  name: 'narrativeAnalysis',
  initialState,
  reducers: {
    addElement: (state, action: PayloadAction<Omit<NarrativeElement, 'id'>>) => {
      const id = `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.elements[id] = {
        ...action.payload,
        id,
      };
      state.metrics.totalElements++;
      state.metrics.elementsByType[action.payload.type]++;
    },
    updateElement: (state, action: PayloadAction<{ id: string } & Partial<NarrativeElement>>) => {
      const element = state.elements[action.payload.id];
      if (element) {
        const oldType = element.type;
        state.elements[action.payload.id] = {
          ...element,
          ...action.payload,
        };
        if (action.payload.type && action.payload.type !== oldType) {
          state.metrics.elementsByType[oldType]--;
          state.metrics.elementsByType[action.payload.type]++;
        }
      }
    },
    removeElement: (state, action: PayloadAction<string>) => {
      const element = state.elements[action.payload];
      if (element) {
        state.metrics.elementsByType[element.type]--;
        state.metrics.totalElements--;
        delete state.elements[action.payload];
      }
    },
    updateElementDevelopment: (state, action: PayloadAction<{ id: string; development: Partial<NarrativeElement['development']> }>) => {
      const element = state.elements[action.payload.id];
      if (element) {
        element.development = {
          ...element.development,
          ...action.payload.development,
        };
      }
    },
    addConnection: (state, action: PayloadAction<{ elementId: string; connection: NarrativeElement['connections'][0] }>) => {
      const element = state.elements[action.payload.elementId];
      if (element) {
        element.connections.push(action.payload.connection);
      }
    },
    implementRecommendation: (state, action: PayloadAction<{ analysisId: string; recommendationIndex: number }>) => {
      const analysis = state.analyses[action.payload.analysisId];
      if (analysis && analysis.recommendations[action.payload.recommendationIndex]) {
        analysis.recommendations[action.payload.recommendationIndex].implemented = true;
      }
    },
    updateMetrics: (state) => {
      const elements = Object.values(state.elements);
      const analyses = Object.values(state.analyses);
      const completedAnalyses = analyses.filter(analysis => analysis.status === 'completed');
      
      const totalConnections = elements.reduce((sum, elem) => sum + elem.connections.length, 0);
      const totalProgress = elements.reduce((sum, elem) => sum + elem.development.progress, 0);
      
      const totalRecommendations = analyses.reduce((sum, analysis) => sum + (analysis.recommendations?.length || 0), 0);
      const implementedRecommendations = analyses.reduce(
        (sum, analysis) => sum + (analysis.recommendations?.filter(rec => rec.implemented)?.length || 0),
        0
      );
      
      state.metrics = {
        ...state.metrics,
        averageConnections: elements.length > 0 ? totalConnections / elements.length : 0,
        developmentProgress: elements.length > 0 ? totalProgress / (elements.length * 100) : 0,
        analysisCompletionRate: analyses.length > 0 ? completedAnalyses.length / analyses.length : 0,
        recommendationImplementationRate: totalRecommendations > 0 ? implementedRecommendations / totalRecommendations : 0,
      };
    },
    startAnalyzing: (state) => {
      state.isAnalyzing = true;
    },
    stopAnalyzing: (state) => {
      state.isAnalyzing = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startNarrativeAnalysis.fulfilled, (state, action) => {
        state.analyses[action.payload.id] = {
          ...action.payload,
          status: 'pending',
          findings: [],
          recommendations: [],
          metadata: action.payload.metadata || {},
        };
        state.activeAnalyses.push(action.payload.id);
      })
      .addCase(startNarrativeAnalysis.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateNarrativeAnalysis.fulfilled, (state, action) => {
        const analysis = state.analyses[action.payload.id];
        if (analysis) {
          analysis.status = action.payload.status;
          if (action.payload.findings) {
            analysis.findings = action.payload.findings;
          }
          if (action.payload.recommendations) {
            analysis.recommendations = action.payload.recommendations;
          }
          if (action.payload.error) {
            analysis.error = action.payload.error;
          }
          if (action.payload.status === 'completed' || action.payload.status === 'failed') {
            analysis.endTime = action.payload.timestamp;
            analysis.duration = analysis.endTime - analysis.startTime;
            state.activeAnalyses = state.activeAnalyses.filter(id => id !== action.payload.id);
          }
        }
      })
      .addCase(updateNarrativeAnalysis.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  addElement,
  updateElement,
  removeElement,
  updateElementDevelopment,
  addConnection,
  implementRecommendation,
  updateMetrics,
  startAnalyzing,
  stopAnalyzing,
  clearError,
} = narrativeAnalysisSlice.actions;

// Selectors
export const selectElements = (state: RootState) => state.narrativeAnalysis.elements;
export const selectAnalyses = (state: RootState) => state.narrativeAnalysis.analyses;
export const selectActiveAnalyses = (state: RootState) => state.narrativeAnalysis.activeAnalyses;
export const selectMetrics = (state: RootState) => state.narrativeAnalysis.metrics;
export const selectError = (state: RootState) => state.narrativeAnalysis.error;
export const selectIsAnalyzing = (state: RootState) => state.narrativeAnalysis.isAnalyzing;

export const selectElementById = (id: string) => (state: RootState) =>
  state.narrativeAnalysis.elements[id];

export const selectAnalysisById = (id: string) => (state: RootState) =>
  state.narrativeAnalysis.analyses[id];

export const selectElementsByType = (type: NarrativeElement['type']) => (state: RootState) =>
  Object.values(state.narrativeAnalysis.elements).filter(elem => elem.type === type);

export const selectAnalysesByElement = (elementId: string) => (state: RootState) =>
  Object.values(state.narrativeAnalysis.analyses).filter(analysis => analysis.elementId === elementId);

export const selectElementConnections = (elementId: string) => (state: RootState) => {
  const element = state.narrativeAnalysis.elements[elementId];
  return element ? element.connections.map(conn => ({
    ...conn,
    element: state.narrativeAnalysis.elements[conn.elementId],
  })) : [];
};

export const selectPendingRecommendations = (state: RootState) =>
  Object.values(state.narrativeAnalysis.analyses).flatMap(analysis =>
    (analysis.recommendations || [])
      .filter(rec => !rec.implemented)
      .map(rec => ({ ...rec, analysisId: analysis.id }))
  );

export default narrativeAnalysisSlice.reducer; 
