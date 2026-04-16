import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/shared/store/performance/store';

// Types
export interface PerformanceMetric {
  id: string;
  type: string;
  value: number;
  threshold?: number;
  timestamp: number;
  metadata: Record<string, any>;
}

export interface PerformanceOperation {
  id: string;
  type: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metrics: {
    cpuUsage?: number;
    memoryUsage?: number;
    networkLatency?: number;
  };
  metadata: Record<string, any>;
}

export interface PerformanceThreshold {
  id: string;
  metricType: string;
  minValue?: number;
  maxValue?: number;
  targetValue?: number;
  metadata: Record<string, any>;
}

export interface PerformanceState {
  metrics: Record<string, PerformanceMetric>;
  operations: Record<string, PerformanceOperation>;
  thresholds: Record<string, PerformanceThreshold>;
  activeOperations: string[];
  error: string | null;
  isMonitoring: boolean;
}

// Initial state
const initialState: PerformanceState = {
  metrics: {},
  operations: {},
  thresholds: {},
  activeOperations: [],
  error: null,
  isMonitoring: true,
};

// Async thunks
export const startOperation = createAsyncThunk(
  'performance/startOperation',
  async (
    { type, metadata }: { type: string; metadata?: Record<string, any> },
    { rejectWithValue }
  ) => {
    try {
      const id = `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return {
        id,
        type,
        startTime: Date.now(),
        metadata: metadata || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start operation');
    }
  }
);

export const endOperation = createAsyncThunk(
  'performance/endOperation',
  async (
    { id, metrics }: { id: string; metrics?: PerformanceOperation['metrics'] },
    { rejectWithValue }
  ) => {
    try {
      return {
        id,
        endTime: Date.now(),
        metrics: metrics || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to end operation');
    }
  }
);

// Slice
const performanceSlice = createSlice({
  name: 'performance',
  initialState,
  reducers: {
    addMetric: (state, action: PayloadAction<Omit<PerformanceMetric, 'id' | 'timestamp'>>) => {
      if (!state.isMonitoring) {return;}
      const id = `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.metrics[id] = {
        ...action.payload,
        id,
        timestamp: Date.now(),
      };

      // Check threshold if exists
      const threshold = Object.values(state.thresholds).find(t => t.metricType === action.payload.type);
      if (threshold) {
        if (
          (threshold.minValue !== undefined && action.payload.value < threshold.minValue) ||
          (threshold.maxValue !== undefined && action.payload.value > threshold.maxValue)
        ) {
          // Add threshold violation metric
          const violationId = `violation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          state.metrics[violationId] = {
            id: violationId,
            type: `${action.payload.type}_threshold_violation`,
            value: action.payload.value,
            threshold: threshold.targetValue,
            timestamp: Date.now(),
            metadata: {
              thresholdId: threshold.id,
              violation: threshold.minValue !== undefined ? 'min' : 'max',
              expectedValue: threshold.minValue !== undefined ? threshold.minValue : threshold.maxValue,
            },
          };
        }
      }
    },
    updateMetric: (state, action: PayloadAction<{ id: string; value: number; metadata?: Record<string, any> }>) => {
      const metric = state.metrics[action.payload.id];
      if (metric) {
        metric.value = action.payload.value;
        if (action.payload.metadata) {
          metric.metadata = { ...metric.metadata, ...action.payload.metadata };
        }
      }
    },
    addThreshold: (state, action: PayloadAction<Omit<PerformanceThreshold, 'id'>>) => {
      const id = `threshold_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.thresholds[id] = {
        ...action.payload,
        id,
      };
    },
    updateThreshold: (state, action: PayloadAction<{ id: string } & Partial<PerformanceThreshold>>) => {
      const threshold = state.thresholds[action.payload.id];
      if (threshold) {
        state.thresholds[action.payload.id] = {
          ...threshold,
          ...action.payload,
        };
      }
    },
    removeThreshold: (state, action: PayloadAction<string>) => {
      delete state.thresholds[action.payload];
    },
    clearMetrics: (state) => {
      state.metrics = {};
    },
    clearOperations: (state) => {
      state.operations = {};
      state.activeOperations = [];
    },
    startMonitoring: (state) => {
      state.isMonitoring = true;
    },
    stopMonitoring: (state) => {
      state.isMonitoring = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startOperation.fulfilled, (state, action) => {
        if (!state.isMonitoring) {return;}
        state.operations[action.payload.id] = {
          ...action.payload,
          metrics: {},
          metadata: action.payload.metadata || {},
        };
        state.activeOperations.push(action.payload.id);
      })
      .addCase(startOperation.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(endOperation.fulfilled, (state, action) => {
        const operation = state.operations[action.payload.id];
        if (operation) {
          operation.endTime = action.payload.endTime;
          operation.duration = action.payload.endTime - operation.startTime;
          operation.metrics = action.payload.metrics || {};
        }
        state.activeOperations = state.activeOperations.filter(id => id !== action.payload.id);
      })
      .addCase(endOperation.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  addMetric,
  updateMetric,
  addThreshold,
  updateThreshold,
  removeThreshold,
  clearMetrics,
  clearOperations,
  startMonitoring,
  stopMonitoring,
  clearError,
} = performanceSlice.actions;

// Selectors
export const selectMetrics = (state: RootState) => state.performance.metrics;
export const selectOperations = (state: RootState) => state.performance.operations;
export const selectThresholds = (state: RootState) => state.performance.thresholds;
export const selectActiveOperations = (state: RootState) => state.performance.activeOperations;
export const selectPerformanceError = (state: RootState) => state.performance.error;
export const selectIsMonitoring = (state: RootState) => state.performance.isMonitoring;

export const selectMetricById = (id: string) => (state: RootState) =>
  state.performance.metrics[id];

export const selectOperationById = (id: string) => (state: RootState) =>
  state.performance.operations[id];

export const selectThresholdById = (id: string) => (state: RootState) =>
  state.performance.thresholds[id];

export const selectMetricsByType = (type: string) => (state: RootState) =>
  Object.values(state.performance.metrics).filter(metric => metric.type === type);

export const selectOperationsByType = (type: string) => (state: RootState) =>
  Object.values(state.performance.operations).filter(operation => operation.type === type);

export const selectThresholdsByMetricType = (metricType: string) => (state: RootState) =>
  Object.values(state.performance.thresholds).filter(threshold => threshold.metricType === metricType);

export default performanceSlice.reducer; 
