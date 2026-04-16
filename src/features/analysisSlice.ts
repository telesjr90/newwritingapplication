import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/store';

// Types
export interface AnalysisTask {
  id: string;
  type: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  result?: any;
  error?: string;
  startTime: number;
  endTime?: number;
  config: Record<string, any>;
  metrics: {
    cpuUsage: number;
    memoryUsage: number;
    duration: number;
  };
}

export interface AnalysisState {
  tasks: Record<string, AnalysisTask>;
  activeTaskIds: string[];
  results: Record<string, any>;
  error: string | null;
  isLoading: boolean;
}

// Initial state
const initialState: AnalysisState = {
  tasks: {},
  activeTaskIds: [],
  results: {},
  error: null,
  isLoading: false,
};

// Async thunks
export const runAnalysis = createAsyncThunk(
  'analysis/runAnalysis',
  async (config: { type: string; params: Record<string, any> }, { rejectWithValue }) => {
    try {
      // Implementation will be added when worker pool is ready
      return { id: 'temp', result: {} };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to run analysis');
    }
  }
);

export const cancelAnalysis = createAsyncThunk(
  'analysis/cancelAnalysis',
  async (taskId: string, { rejectWithValue }) => {
    try {
      // Implementation will be added when worker pool is ready
      return taskId;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to cancel analysis');
    }
  }
);

// Slice
const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    updateTaskProgress: (state, action: PayloadAction<{ taskId: string; progress: number }>) => {
      const task = state.tasks[action.payload.taskId];
      if (task) {
        task.progress = action.payload.progress;
      }
    },
    updateTaskStatus: (state, action: PayloadAction<{ taskId: string; status: AnalysisTask['status'] }>) => {
      const task = state.tasks[action.payload.taskId];
      if (task) {
        task.status = action.payload.status;
        if (action.payload.status === 'completed' || action.payload.status === 'failed') {
          task.endTime = Date.now();
          state.activeTaskIds = state.activeTaskIds.filter(id => id !== action.payload.taskId);
        }
      }
    },
    updateTaskMetrics: (state, action: PayloadAction<{ taskId: string; metrics: AnalysisTask['metrics'] }>) => {
      const task = state.tasks[action.payload.taskId];
      if (task) {
        task.metrics = action.payload.metrics;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    clearResults: (state) => {
      state.results = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(runAnalysis.pending, (state, action) => {
        state.isLoading = true;
        const taskId = action.meta.requestId;
        state.tasks[taskId] = {
          id: taskId,
          type: action.meta.arg.type,
          status: 'pending',
          progress: 0,
          startTime: Date.now(),
          config: action.meta.arg.params,
          metrics: {
            cpuUsage: 0,
            memoryUsage: 0,
            duration: 0,
          },
        };
        state.activeTaskIds.push(taskId);
      })
      .addCase(runAnalysis.fulfilled, (state, action) => {
        state.isLoading = false;
        const taskId = action.meta.requestId;
        const task = state.tasks[taskId];
        if (task) {
          task.status = 'completed';
          task.result = action.payload.result;
          task.endTime = Date.now();
          state.results[taskId] = action.payload.result;
        }
        state.activeTaskIds = state.activeTaskIds.filter(id => id !== taskId);
      })
      .addCase(runAnalysis.rejected, (state, action) => {
        state.isLoading = false;
        const taskId = action.meta.requestId;
        const task = state.tasks[taskId];
        if (task) {
          task.status = 'failed';
          task.error = action.payload as string;
          task.endTime = Date.now();
        }
        state.error = action.payload as string;
        state.activeTaskIds = state.activeTaskIds.filter(id => id !== taskId);
      })
      .addCase(cancelAnalysis.fulfilled, (state, action) => {
        const taskId = action.payload;
        const task = state.tasks[taskId];
        if (task) {
          task.status = 'failed';
          task.error = 'Analysis cancelled';
          task.endTime = Date.now();
        }
        state.activeTaskIds = state.activeTaskIds.filter(id => id !== taskId);
      });
  },
});

// Actions
export const {
  updateTaskProgress,
  updateTaskStatus,
  updateTaskMetrics,
  clearError,
  clearResults,
} = analysisSlice.actions;

// Selectors
export const selectAnalysisTasks = (state: RootState) => state.analysis.tasks;
export const selectActiveTaskIds = (state: RootState) => state.analysis.activeTaskIds;
export const selectAnalysisResults = (state: RootState) => state.analysis.results;
export const selectAnalysisError = (state: RootState) => state.analysis.error;
export const selectIsLoading = (state: RootState) => state.analysis.isLoading;

export const selectTaskById = (taskId: string) => (state: RootState) => state.analysis.tasks[taskId];
export const selectResultById = (taskId: string) => (state: RootState) => state.analysis.results[taskId];

export default analysisSlice.reducer; 
