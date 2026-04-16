import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/shared/store/state/store';

// Types
export interface StateValue {
  id: string;
  key: string;
  value: any;
  type: string;
  version: number;
  metadata: Record<string, any>;
  timestamp: number;
}

export interface StateHistory {
  id: string;
  stateId: string;
  value: any;
  version: number;
  metadata: Record<string, any>;
  timestamp: number;
}

export interface StateSubscription {
  id: string;
  stateId: string;
  callback: (value: any) => void;
  metadata: Record<string, any>;
}

export interface AppState {
  values: Record<string, StateValue>;
  history: Record<string, StateHistory[]>;
  subscriptions: Record<string, StateSubscription[]>;
  error: string | null;
  isLoading: boolean;
  lastSync: number | null;
}

// Initial state
const initialState: AppState = {
  values: {},
  history: {},
  subscriptions: {},
  error: null,
  isLoading: false,
  lastSync: null,
};

// Async thunks
export const syncState = createAsyncThunk(
  'state/sync',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      // Implementation will be added when state sync system is ready
      return {
        timestamp: Date.now(),
        values: state.state.values,
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'State sync failed');
    }
  }
);

// Slice
const stateSlice = createSlice({
  name: 'state',
  initialState,
  reducers: {
    setState: (state, action: PayloadAction<{ key: string; value: any; metadata?: Record<string, any> }>) => {
      const id = action.payload.key;
      const now = Date.now();
      const currentValue = state.values[id];
      
      // Create history entry if value exists
      if (currentValue) {
        if (!state.history[id]) {
          state.history[id] = [];
        }
        state.history[id].push({
          id: `${id}_${currentValue.version}`,
          stateId: id,
          value: currentValue.value,
          version: currentValue.version,
          metadata: currentValue.metadata,
          timestamp: currentValue.timestamp,
        });
      }

      // Update or create new value
      state.values[id] = {
        id,
        key: action.payload.key,
        value: action.payload.value,
        type: typeof action.payload.value,
        version: currentValue ? currentValue.version + 1 : 1,
        metadata: {
          ...(currentValue?.metadata || {}),
          ...(action.payload.metadata || {}),
        },
        timestamp: now,
      };

      // Notify subscribers
      const subscribers = state.subscriptions[id] || [];
      subscribers.forEach(sub => {
        try {
          sub.callback(action.payload.value);
        } catch (error) {
          console.error('Subscriber callback failed:', error);
        }
      });
    },
    deleteState: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.values[id];
      delete state.history[id];
      delete state.subscriptions[id];
    },
    subscribe: (state, action: PayloadAction<{ stateId: string; subscription: Omit<StateSubscription, 'id'> }>) => {
      const { stateId, subscription } = action.payload;
      const id = `${stateId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      if (!state.subscriptions[stateId]) {
        state.subscriptions[stateId] = [];
      }

      state.subscriptions[stateId].push({
        ...subscription,
        id,
      });
    },
    unsubscribe: (state, action: PayloadAction<{ stateId: string; subscriptionId: string }>) => {
      const { stateId, subscriptionId } = action.payload;
      const subscriptions = state.subscriptions[stateId];
      
      if (subscriptions) {
        state.subscriptions[stateId] = subscriptions.filter(sub => sub.id !== subscriptionId);
        if (state.subscriptions[stateId].length === 0) {
          delete state.subscriptions[stateId];
        }
      }
    },
    clearHistory: (state, action: PayloadAction<string>) => {
      delete state.history[action.payload];
    },
    clearAllHistory: (state) => {
      state.history = {};
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncState.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(syncState.fulfilled, (state, action) => {
        state.isLoading = false;
        state.lastSync = action.payload.timestamp;
      })
      .addCase(syncState.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  setState,
  deleteState,
  subscribe,
  unsubscribe,
  clearHistory,
  clearAllHistory,
  clearError,
} = stateSlice.actions;

// Selectors
export const selectStateValues = (state: RootState) => state.state.values;
export const selectStateHistory = (state: RootState) => state.state.history;
export const selectStateError = (state: RootState) => state.state.error;
export const selectIsLoading = (state: RootState) => state.state.isLoading;
export const selectLastSync = (state: RootState) => state.state.lastSync;

export const selectStateValue = (key: string) => (state: RootState) =>
  state.state.values[key]?.value;

export const selectStateMetadata = (key: string) => (state: RootState) =>
  state.state.values[key]?.metadata;

export const selectStateVersion = (key: string) => (state: RootState) =>
  state.state.values[key]?.version;

export const selectStateHistory = (key: string) => (state: RootState) =>
  state.state.history[key] || [];

export const selectStateSubscriptions = (key: string) => (state: RootState) =>
  state.state.subscriptions[key] || [];

export default stateSlice.reducer; 
