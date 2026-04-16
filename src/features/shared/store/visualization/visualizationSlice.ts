import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/shared/store/visualization/store';

// Types
export interface Visualization {
  id: string;
  type: string;
  data: any;
  config: Record<string, any>;
  status: 'pending' | 'rendering' | 'complete' | 'failed';
  error?: string;
  dimensions: {
    width: number;
    height: number;
  };
  metadata: {
    createdAt: number;
    updatedAt: number;
    renderTime?: number;
  };
}

export interface VisualizationState {
  visualizations: Record<string, Visualization>;
  activeVisualizationId: string | null;
  error: string | null;
  isLoading: boolean;
  renderQueue: string[];
}

// Initial state
const initialState: VisualizationState = {
  visualizations: {},
  activeVisualizationId: null,
  error: null,
  isLoading: false,
  renderQueue: [],
};

// Async thunks
export const createVisualization = createAsyncThunk(
  'visualization/create',
  async (config: { type: string; data: any; dimensions: { width: number; height: number } }, { rejectWithValue }) => {
    try {
      // Implementation will be added when visualization system is ready
      return {
        id: 'temp',
        type: config.type,
        data: config.data,
        dimensions: config.dimensions,
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create visualization');
    }
  }
);

export const updateVisualization = createAsyncThunk(
  'visualization/update',
  async (
    { id, config }: { id: string; config: Partial<Visualization> },
    { rejectWithValue }
  ) => {
    try {
      // Implementation will be added when visualization system is ready
      return { id, config };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update visualization');
    }
  }
);

// Slice
const visualizationSlice = createSlice({
  name: 'visualization',
  initialState,
  reducers: {
    setActiveVisualization: (state, action: PayloadAction<string>) => {
      state.activeVisualizationId = action.payload;
    },
    clearActiveVisualization: (state) => {
      state.activeVisualizationId = null;
    },
    updateVisualizationStatus: (state, action: PayloadAction<{ id: string; status: Visualization['status'] }>) => {
      const visualization = state.visualizations[action.payload.id];
      if (visualization) {
        visualization.status = action.payload.status;
        visualization.metadata.updatedAt = Date.now();
      }
    },
    updateVisualizationDimensions: (
      state,
      action: PayloadAction<{ id: string; dimensions: Visualization['dimensions'] }>
    ) => {
      const visualization = state.visualizations[action.payload.id];
      if (visualization) {
        visualization.dimensions = action.payload.dimensions;
        visualization.metadata.updatedAt = Date.now();
      }
    },
    addToRenderQueue: (state, action: PayloadAction<string>) => {
      if (!state.renderQueue.includes(action.payload)) {
        state.renderQueue.push(action.payload);
      }
    },
    removeFromRenderQueue: (state, action: PayloadAction<string>) => {
      state.renderQueue = state.renderQueue.filter(id => id !== action.payload);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createVisualization.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createVisualization.fulfilled, (state, action) => {
        state.isLoading = false;
        const now = Date.now();
        state.visualizations[action.payload.id] = {
          ...action.payload,
          status: 'pending',
          config: {},
          metadata: {
            createdAt: now,
            updatedAt: now,
          },
        };
        state.renderQueue.push(action.payload.id);
      })
      .addCase(createVisualization.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateVisualization.fulfilled, (state, action) => {
        const visualization = state.visualizations[action.payload.id];
        if (visualization) {
          state.visualizations[action.payload.id] = {
            ...visualization,
            ...action.payload.config,
            metadata: {
              ...visualization.metadata,
              updatedAt: Date.now(),
            },
          };
        }
      })
      .addCase(updateVisualization.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  setActiveVisualization,
  clearActiveVisualization,
  updateVisualizationStatus,
  updateVisualizationDimensions,
  addToRenderQueue,
  removeFromRenderQueue,
  clearError,
} = visualizationSlice.actions;

// Selectors
export const selectVisualizations = (state: RootState) => state.visualization.visualizations;
export const selectActiveVisualizationId = (state: RootState) => state.visualization.activeVisualizationId;
export const selectActiveVisualization = (state: RootState) =>
  state.visualization.activeVisualizationId
    ? state.visualization.visualizations[state.visualization.activeVisualizationId]
    : null;
export const selectVisualizationError = (state: RootState) => state.visualization.error;
export const selectIsLoading = (state: RootState) => state.visualization.isLoading;
export const selectRenderQueue = (state: RootState) => state.visualization.renderQueue;

export const selectVisualizationById = (id: string) => (state: RootState) =>
  state.visualization.visualizations[id];

export default visualizationSlice.reducer; 
