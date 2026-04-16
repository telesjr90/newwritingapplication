import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/project/store/store';

// Types
export interface ResearchTask {
  id: string;
  type: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'experiment' | 'analysis' | 'prototype' | 'validation';
  hypothesis: string;
  variables: Record<string, any>;
  results?: Record<string, any>;
  startTime?: number;
  endTime?: number;
  duration?: number;
  error?: string;
  progress: number;
  metadata: Record<string, any>;
}

export interface ResearchExperiment {
  id: string;
  name: string;
  description: string;
  status: 'planned' | 'active' | 'completed' | 'failed';
  tasks: string[];
  hypothesis: string;
  variables: Record<string, any>;
  results?: Record<string, any>;
  startTime?: number;
  endTime?: number;
  metadata: Record<string, any>;
}

export interface ResearchMetrics {
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageTaskDuration: number;
  successRate: number;
  experimentCount: number;
  validationRate: number;
}

export interface ResearchState {
  tasks: Record<string, ResearchTask>;
  experiments: Record<string, ResearchExperiment>;
  activeTasks: string[];
  activeExperiment: string | null;
  metrics: ResearchMetrics;
  error: string | null;
  isResearchMode: boolean;
}

// Initial state
const initialState: ResearchState = {
  tasks: {},
  experiments: {},
  activeTasks: [],
  activeExperiment: null,
  metrics: {
    totalTasks: 0,
    completedTasks: 0,
    failedTasks: 0,
    averageTaskDuration: 0,
    successRate: 0,
    experimentCount: 0,
    validationRate: 0,
  },
  error: null,
  isResearchMode: false,
};

// Async thunks
export const startResearchTask = createAsyncThunk(
  'research/startTask',
  async (
    {
      type,
      priority,
      category,
      hypothesis,
      variables,
      metadata,
    }: {
      type: string;
      priority: ResearchTask['priority'];
      category: ResearchTask['category'];
      hypothesis: string;
      variables: Record<string, any>;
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
        hypothesis,
        variables,
        startTime: Date.now(),
        metadata: metadata || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start research task');
    }
  }
);

export const updateResearchTask = createAsyncThunk(
  'research/updateTask',
  async (
    {
      id,
      status,
      progress,
      results,
      error,
    }: {
      id: string;
      status: ResearchTask['status'];
      progress: number;
      results?: Record<string, any>;
      error?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      return {
        id,
        status,
        progress,
        results,
        error,
        timestamp: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update research task');
    }
  }
);

// Slice
const researchSlice = createSlice({
  name: 'research',
  initialState,
  reducers: {
    addExperiment: (state, action: PayloadAction<Omit<ResearchExperiment, 'id'>>) => {
      const id = `experiment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.experiments[id] = {
        ...action.payload,
        id,
      };
      state.metrics.experimentCount++;
    },
    updateExperiment: (state, action: PayloadAction<{ id: string } & Partial<ResearchExperiment>>) => {
      const experiment = state.experiments[action.payload.id];
      if (experiment) {
        state.experiments[action.payload.id] = {
          ...experiment,
          ...action.payload,
        };
      }
    },
    removeExperiment: (state, action: PayloadAction<string>) => {
      delete state.experiments[action.payload];
      state.metrics.experimentCount--;
    },
    setActiveExperiment: (state, action: PayloadAction<string>) => {
      state.activeExperiment = action.payload;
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
      const validatedTasks = tasks.filter(task =>
        task.category === 'validation' && task.status === 'completed'
      );
      
      state.metrics = {
        ...state.metrics,
        totalTasks: tasks.length,
        completedTasks: completedTasks.length,
        failedTasks: failedTasks.length,
        averageTaskDuration: completedTasks.reduce((acc, task) => acc + (task.duration || 0), 0) / completedTasks.length || 0,
        successRate: tasks.length > 0 ? completedTasks.length / tasks.length : 0,
        validationRate: completedTasks.length > 0 ? validatedTasks.length / completedTasks.length : 0,
      };
    },
    clearCompletedTasks: (state) => {
      const newTasks: Record<string, ResearchTask> = {};
      Object.entries(state.tasks).forEach(([id, task]) => {
        if (task.status === 'pending' || task.status === 'in_progress') {
          newTasks[id] = task;
        }
      });
      state.tasks = newTasks;
    },
    enableResearchMode: (state) => {
      state.isResearchMode = true;
    },
    disableResearchMode: (state) => {
      state.isResearchMode = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startResearchTask.fulfilled, (state, action) => {
        state.tasks[action.payload.id] = {
          ...action.payload,
          status: 'pending',
          progress: 0,
          metadata: action.payload.metadata || {},
        };
        state.activeTasks.push(action.payload.id);
        state.metrics.totalTasks++;
      })
      .addCase(startResearchTask.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateResearchTask.fulfilled, (state, action) => {
        const task = state.tasks[action.payload.id];
        if (task) {
          task.status = action.payload.status;
          task.progress = action.payload.progress;
          if (action.payload.results) {
            task.results = action.payload.results;
          }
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
      .addCase(updateResearchTask.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  addExperiment,
  updateExperiment,
  removeExperiment,
  setActiveExperiment,
  updateTaskMetadata,
  updateMetrics,
  clearCompletedTasks,
  enableResearchMode,
  disableResearchMode,
  clearError,
} = researchSlice.actions;

// Selectors
export const selectTasks = (state: RootState) => state.research.tasks;
export const selectExperiments = (state: RootState) => state.research.experiments;
export const selectActiveTasks = (state: RootState) => state.research.activeTasks;
export const selectActiveExperiment = (state: RootState) => state.research.activeExperiment;
export const selectMetrics = (state: RootState) => state.research.metrics;
export const selectResearchError = (state: RootState) => state.research.error;
export const selectIsResearchMode = (state: RootState) => state.research.isResearchMode;

export const selectTaskById = (id: string) => (state: RootState) =>
  state.research.tasks[id];

export const selectExperimentById = (id: string) => (state: RootState) =>
  state.research.experiments[id];

export const selectTasksByType = (type: string) => (state: RootState) =>
  Object.values(state.research.tasks).filter(task => task.type === type);

export const selectTasksByCategory = (category: ResearchTask['category']) => (state: RootState) =>
  Object.values(state.research.tasks).filter(task => task.category === category);

export const selectTasksByPriority = (priority: ResearchTask['priority']) => (state: RootState) =>
  Object.values(state.research.tasks).filter(task => task.priority === priority);

export const selectTasksByExperiment = (experimentId: string) => (state: RootState) => {
  const experiment = state.research.experiments[experimentId];
  return experiment ? experiment.tasks.map(taskId => state.research.tasks[taskId]).filter(Boolean) : [];
};

export const selectValidatedTasks = (state: RootState) =>
  Object.values(state.research.tasks).filter(
    task => task.category === 'validation' && task.status === 'completed'
  );

export default researchSlice.reducer; 
