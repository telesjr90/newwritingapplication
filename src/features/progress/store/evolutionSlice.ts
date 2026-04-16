import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/progress/store/store';

// Types
export interface EvolutionTask {
  id: string;
  type: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'feature' | 'optimization' | 'refactor' | 'upgrade';
  dependencies: string[];
  startTime?: number;
  endTime?: number;
  duration?: number;
  error?: string;
  progress: number;
  metadata: Record<string, any>;
}

export interface EvolutionPhase {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  tasks: string[];
  startTime?: number;
  endTime?: number;
  metadata: Record<string, any>;
}

export interface EvolutionMetrics {
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageTaskDuration: number;
  successRate: number;
}

export interface EvolutionState {
  tasks: Record<string, EvolutionTask>;
  phases: Record<string, EvolutionPhase>;
  activeTasks: string[];
  activePhase: string | null;
  metrics: EvolutionMetrics;
  error: string | null;
  isEvolutionMode: boolean;
}

// Initial state
const initialState: EvolutionState = {
  tasks: {},
  phases: {},
  activeTasks: [],
  activePhase: null,
  metrics: {
    totalTasks: 0,
    completedTasks: 0,
    failedTasks: 0,
    averageTaskDuration: 0,
    successRate: 0,
  },
  error: null,
  isEvolutionMode: false,
};

// Async thunks
export const startEvolutionTask = createAsyncThunk(
  'evolution/startTask',
  async (
    {
      type,
      priority,
      category,
      dependencies,
      metadata,
    }: {
      type: string;
      priority: EvolutionTask['priority'];
      category: EvolutionTask['category'];
      dependencies?: string[];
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
        category,
        dependencies: dependencies || [],
        startTime: Date.now(),
        metadata: metadata || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start evolution task');
    }
  }
);

export const updateEvolutionTask = createAsyncThunk(
  'evolution/updateTask',
  async (
    {
      id,
      status,
      progress,
      error,
    }: {
      id: string;
      status: EvolutionTask['status'];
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
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update evolution task');
    }
  }
);

// Slice
const evolutionSlice = createSlice({
  name: 'evolution',
  initialState,
  reducers: {
    addPhase: (state, action: PayloadAction<Omit<EvolutionPhase, 'id'>>) => {
      const id = `phase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.phases[id] = {
        ...action.payload,
        id,
      };
    },
    updatePhase: (state, action: PayloadAction<{ id: string } & Partial<EvolutionPhase>>) => {
      const phase = state.phases[action.payload.id];
      if (phase) {
        state.phases[action.payload.id] = {
          ...phase,
          ...action.payload,
        };
      }
    },
    removePhase: (state, action: PayloadAction<string>) => {
      delete state.phases[action.payload];
    },
    setActivePhase: (state, action: PayloadAction<string>) => {
      state.activePhase = action.payload;
    },
    updateTaskMetadata: (state, action: PayloadAction<{ id: string; metadata: Record<string, any> }>) => {
      const task = state.tasks[action.payload.id];
      if (task) {
        task.metadata = { ...task.metadata, ...action.payload.metadata };
      }
    },
    updateMetrics: (state) => {
      const tasks = Object.values(state.tasks);
      const completedTasks = tasks.filter(task => task.status === 'completed');
      const failedTasks = tasks.filter(task => task.status === 'failed');
      
      state.metrics = {
        totalTasks: tasks.length,
        completedTasks: completedTasks.length,
        failedTasks: failedTasks.length,
        averageTaskDuration: completedTasks.reduce((acc, task) => acc + (task.duration || 0), 0) / completedTasks.length || 0,
        successRate: tasks.length > 0 ? completedTasks.length / tasks.length : 0,
      };
    },
    clearCompletedTasks: (state) => {
      const newTasks: Record<string, EvolutionTask> = {};
      Object.entries(state.tasks).forEach(([id, task]) => {
        if (task.status === 'pending' || task.status === 'in_progress') {
          newTasks[id] = task;
        }
      });
      state.tasks = newTasks;
    },
    enableEvolutionMode: (state) => {
      state.isEvolutionMode = true;
    },
    disableEvolutionMode: (state) => {
      state.isEvolutionMode = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startEvolutionTask.fulfilled, (state, action) => {
        state.tasks[action.payload.id] = {
          ...action.payload,
          status: 'pending',
          progress: 0,
          metadata: action.payload.metadata || {},
        };
        state.activeTasks.push(action.payload.id);
        state.metrics.totalTasks++;
      })
      .addCase(startEvolutionTask.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateEvolutionTask.fulfilled, (state, action) => {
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
            
            if (action.payload.status === 'completed') {
              state.metrics.completedTasks++;
            } else {
              state.metrics.failedTasks++;
            }
          }
        }
      })
      .addCase(updateEvolutionTask.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  addPhase,
  updatePhase,
  removePhase,
  setActivePhase,
  updateTaskMetadata,
  updateMetrics,
  clearCompletedTasks,
  enableEvolutionMode,
  disableEvolutionMode,
  clearError,
} = evolutionSlice.actions;

// Selectors
export const selectTasks = (state: RootState) => state.evolution.tasks;
export const selectPhases = (state: RootState) => state.evolution.phases;
export const selectActiveTasks = (state: RootState) => state.evolution.activeTasks;
export const selectActivePhase = (state: RootState) => state.evolution.activePhase;
export const selectMetrics = (state: RootState) => state.evolution.metrics;
export const selectEvolutionError = (state: RootState) => state.evolution.error;
export const selectIsEvolutionMode = (state: RootState) => state.evolution.isEvolutionMode;

export const selectTaskById = (id: string) => (state: RootState) =>
  state.evolution.tasks[id];

export const selectPhaseById = (id: string) => (state: RootState) =>
  state.evolution.phases[id];

export const selectTasksByType = (type: string) => (state: RootState) =>
  Object.values(state.evolution.tasks).filter(task => task.type === type);

export const selectTasksByCategory = (category: EvolutionTask['category']) => (state: RootState) =>
  Object.values(state.evolution.tasks).filter(task => task.category === category);

export const selectTasksByPriority = (priority: EvolutionTask['priority']) => (state: RootState) =>
  Object.values(state.evolution.tasks).filter(task => task.priority === priority);

export const selectTasksByPhase = (phaseId: string) => (state: RootState) => {
  const phase = state.evolution.phases[phaseId];
  return phase ? phase.tasks.map(taskId => state.evolution.tasks[taskId]).filter(Boolean) : [];
};

export const selectReadyTasks = (state: RootState) =>
  Object.values(state.evolution.tasks).filter(task =>
    task.status === 'pending' &&
    task.dependencies.every(depId => {
      const depTask = state.evolution.tasks[depId];
      return depTask && depTask.status === 'completed';
    })
  );

export default evolutionSlice.reducer; 
