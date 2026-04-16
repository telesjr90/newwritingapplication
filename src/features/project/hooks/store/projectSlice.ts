import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Project, ProjectError, ProjectStats } from '../../services/types';
import { ProjectFilters } from '../types';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  recentProjects: Project[];
  stats: ProjectStats;
  filters: ProjectFilters;
  loading: boolean;
  error: ProjectError | null;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  recentProjects: [],
  stats: {
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalWords: 0,
  },
  filters: {
    status: 'all',
    genre: 'all',
    sortBy: 'updatedAt',
  },
  loading: false,
  error: null,
};

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.push(action.payload);
      state.recentProjects.unshift(action.payload);
      if (state.recentProjects.length > 5) {
        state.recentProjects.pop();
      }
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.projects[index] = action.payload;
        if (state.currentProject?.id === action.payload.id) {
          state.currentProject = action.payload;
        }
      }
    },
    deleteProject: (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter(p => p.id !== action.payload);
      state.recentProjects = state.recentProjects.filter(p => p.id !== action.payload);
      if (state.currentProject?.id === action.payload) {
        state.currentProject = null;
      }
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
    },
    setRecentProjects: (state, action: PayloadAction<Project[]>) => {
      state.recentProjects = action.payload;
    },
    setStats: (state, action: PayloadAction<ProjectStats>) => {
      state.stats = action.payload;
    },
    setFilters: (state, action: PayloadAction<ProjectFilters>) => {
      state.filters = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<ProjectError | null>) => {
      state.error = action.payload;
    },
  },
});

export const projectActions = projectSlice.actions;
export default projectSlice.reducer;
