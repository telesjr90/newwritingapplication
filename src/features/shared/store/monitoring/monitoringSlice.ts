import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/shared/store/monitoring/store';

// Types
export interface Metric {
  id: string;
  type: string;
  value: number;
  timestamp: number;
  metadata: Record<string, any>;
}

export interface Event {
  id: string;
  type: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: number;
  metadata: Record<string, any>;
}

export interface Operation {
  id: string;
  type: string;
  status: 'started' | 'in_progress' | 'completed' | 'failed';
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata: Record<string, any>;
}

export interface MonitoringState {
  metrics: Record<string, Metric>;
  events: Record<string, Event>;
  operations: Record<string, Operation>;
  activeOperations: string[];
  error: string | null;
  isRecording: boolean;
}

// Initial state
const initialState: MonitoringState = {
  metrics: {},
  events: {},
  operations: {},
  activeOperations: [],
  error: null,
  isRecording: true,
};

// Async thunks
export const startOperation = createAsyncThunk(
  'monitoring/startOperation',
  async (
    { type, metadata }: { type: string; metadata?: Record<string, any> },
    { rejectWithValue }
  ) => {
    try {
      const id = `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return {
        id,
        type,
        metadata: metadata || {},
        startTime: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start operation');
    }
  }
);

export const endOperation = createAsyncThunk(
  'monitoring/endOperation',
  async (
    { id, status, metadata }: { id: string; status: Operation['status']; metadata?: Record<string, any> },
    { rejectWithValue }
  ) => {
    try {
      return {
        id,
        status,
        metadata: metadata || {},
        endTime: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to end operation');
    }
  }
);

// Slice
const monitoringSlice = createSlice({
  name: 'monitoring',
  initialState,
  reducers: {
    addMetric: (state, action: PayloadAction<Omit<Metric, 'id' | 'timestamp'>>) => {
      if (!state.isRecording) {return;}
      const id = `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.metrics[id] = {
        ...action.payload,
        id,
        timestamp: Date.now(),
      };
    },
    addEvent: (state, action: PayloadAction<Omit<Event, 'id' | 'timestamp'>>) => {
      if (!state.isRecording) {return;}
      const id = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.events[id] = {
        ...action.payload,
        id,
        timestamp: Date.now(),
      };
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
    clearMetrics: (state) => {
      state.metrics = {};
    },
    clearEvents: (state) => {
      state.events = {};
    },
    clearOperations: (state) => {
      state.operations = {};
      state.activeOperations = [];
    },
    startRecording: (state) => {
      state.isRecording = true;
    },
    stopRecording: (state) => {
      state.isRecording = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startOperation.fulfilled, (state, action) => {
        if (!state.isRecording) {return;}
        state.operations[action.payload.id] = {
          ...action.payload,
          status: 'started',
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
          operation.status = action.payload.status;
          operation.endTime = action.payload.endTime;
          operation.duration = action.payload.endTime - operation.startTime;
          if (action.payload.metadata) {
            operation.metadata = { ...operation.metadata, ...action.payload.metadata };
          }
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
  addEvent,
  updateMetric,
  clearMetrics,
  clearEvents,
  clearOperations,
  startRecording,
  stopRecording,
  clearError,
} = monitoringSlice.actions;

// Selectors
export const selectMetrics = (state: RootState) => state.monitoring.metrics;
export const selectEvents = (state: RootState) => state.monitoring.events;
export const selectOperations = (state: RootState) => state.monitoring.operations;
export const selectActiveOperations = (state: RootState) => state.monitoring.activeOperations;
export const selectMonitoringError = (state: RootState) => state.monitoring.error;
export const selectIsRecording = (state: RootState) => state.monitoring.isRecording;

export const selectMetricById = (id: string) => (state: RootState) => state.monitoring.metrics[id];
export const selectEventById = (id: string) => (state: RootState) => state.monitoring.events[id];
export const selectOperationById = (id: string) => (state: RootState) => state.monitoring.operations[id];

export const selectMetricsByType = (type: string) => (state: RootState) =>
  Object.values(state.monitoring.metrics).filter(metric => metric.type === type);

export const selectEventsByType = (type: string) => (state: RootState) =>
  Object.values(state.monitoring.events).filter(event => event.type === type);

export const selectOperationsByType = (type: string) => (state: RootState) =>
  Object.values(state.monitoring.operations).filter(operation => operation.type === type);

export default monitoringSlice.reducer; 
