import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/shared/store/maintenance/store';

// Types
export interface MaintenanceTask {
  id: string;
  type: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  startTime?: number;
  endTime?: number;
  duration?: number;
  error?: string;
  progress: number;
  metadata: Record<string, any>;
}

export interface MaintenanceSchedule {
  id: string;
  taskType: string;
  frequency: 'once' | 'daily' | 'weekly' | 'monthly';
  nextRun: number;
  lastRun?: number;
  enabled: boolean;
  metadata: Record<string, any>;
}

export interface MaintenanceState {
  tasks: Record<string, MaintenanceTask>;
  schedules: Record<string, MaintenanceSchedule>;
  activeTasks: string[];
  error: string | null;
  isMaintenanceMode: boolean;
}

// Initial state
const initialState: MaintenanceState = {
  tasks: {},
  schedules: {},
  activeTasks: [],
  error: null,
  isMaintenanceMode: false,
};

// Async thunks
export const startMaintenanceTask = createAsyncThunk(
  'maintenance/startTask',
  async (
    {
      type,
      priority,
      metadata,
    }: {
      type: string;
      priority: MaintenanceTask['priority'];
      metadata?: Record<string, any>;
    },
    { rejectWithValue }
  ) => {
    try {
      const id = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return {
        id,
        type,
        priority,
        startTime: Date.now(),
        metadata: metadata || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start maintenance task');
    }
  }
);

export const updateMaintenanceTask = createAsyncThunk(
  'maintenance/updateTask',
  async (
    {
      id,
      status,
      progress,
      error,
    }: {
      id: string;
      status: MaintenanceTask['status'];
      progress: number;
      error?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      return {
        id,
        status,
        progress,
        error,
        timestamp: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update maintenance task');
    }
  }
);

// Slice
const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    addSchedule: (state, action: PayloadAction<Omit<MaintenanceSchedule, 'id'>>) => {
      const id = `schedule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.schedules[id] = {
        ...action.payload,
        id,
      };
    },
    updateSchedule: (state, action: PayloadAction<{ id: string } & Partial<MaintenanceSchedule>>) => {
      const schedule = state.schedules[action.payload.id];
      if (schedule) {
        state.schedules[action.payload.id] = {
          ...schedule,
          ...action.payload,
        };
      }
    },
    removeSchedule: (state, action: PayloadAction<string>) => {
      delete state.schedules[action.payload];
    },
    updateTaskMetadata: (state, action: PayloadAction<{ id: string; metadata: Record<string, any> }>) => {
      const task = state.tasks[action.payload.id];
      if (task) {
        task.metadata = { ...task.metadata, ...action.payload.metadata };
      }
    },
    clearCompletedTasks: (state) => {
      const newTasks: Record<string, MaintenanceTask> = {};
      Object.entries(state.tasks).forEach(([id, task]) => {
        if (task.status === 'pending' || task.status === 'in_progress') {
          newTasks[id] = task;
        }
      });
      state.tasks = newTasks;
    },
    enableMaintenanceMode: (state) => {
      state.isMaintenanceMode = true;
    },
    disableMaintenanceMode: (state) => {
      state.isMaintenanceMode = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startMaintenanceTask.fulfilled, (state, action) => {
        state.tasks[action.payload.id] = {
          ...action.payload,
          status: 'pending',
          progress: 0,
          metadata: action.payload.metadata || {},
        };
        state.activeTasks.push(action.payload.id);
      })
      .addCase(startMaintenanceTask.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateMaintenanceTask.fulfilled, (state, action) => {
        const task = state.tasks[action.payload.id];
        if (task) {
          task.status = action.payload.status;
          task.progress = action.payload.progress;
          if (action.payload.error) {
            task.error = action.payload.error;
          }
          if (action.payload.status === 'completed' || action.payload.status === 'failed') {
            task.endTime = action.payload.timestamp;
            task.duration = task.endTime - (task.startTime || 0);
            state.activeTasks = state.activeTasks.filter(id => id !== action.payload.id);
          }
        }
      })
      .addCase(updateMaintenanceTask.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  addSchedule,
  updateSchedule,
  removeSchedule,
  updateTaskMetadata,
  clearCompletedTasks,
  enableMaintenanceMode,
  disableMaintenanceMode,
  clearError,
} = maintenanceSlice.actions;

// Selectors
export const selectTasks = (state: RootState) => state.maintenance.tasks;
export const selectSchedules = (state: RootState) => state.maintenance.schedules;
export const selectActiveTasks = (state: RootState) => state.maintenance.activeTasks;
export const selectMaintenanceError = (state: RootState) => state.maintenance.error;
export const selectIsMaintenanceMode = (state: RootState) => state.maintenance.isMaintenanceMode;

export const selectTaskById = (id: string) => (state: RootState) =>
  state.maintenance.tasks[id];

export const selectScheduleById = (id: string) => (state: RootState) =>
  state.maintenance.schedules[id];

export const selectTasksByType = (type: string) => (state: RootState) =>
  Object.values(state.maintenance.tasks).filter(task => task.type === type);

export const selectSchedulesByType = (type: string) => (state: RootState) =>
  Object.values(state.maintenance.schedules).filter(schedule => schedule.taskType === type);

export const selectTasksByPriority = (priority: MaintenanceTask['priority']) => (state: RootState) =>
  Object.values(state.maintenance.tasks).filter(task => task.priority === priority);

export const selectPendingSchedules = (state: RootState) =>
  Object.values(state.maintenance.schedules).filter(
    schedule => schedule.enabled && schedule.nextRun <= Date.now()
  );

export default maintenanceSlice.reducer; 
