import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Character, Relationship } from '@/store/slices/types/character';
import type { Theme } from '@/store/slices/types/dramatica';

interface Project {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  characters: Character[];
  relationships: Relationship[];
  themes: Theme[];
}

interface ProjectState {
  currentProject: Project | null;
  projects: Project[];
  loading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  currentProject: null,
  projects: [],
  loading: false,
  error: null,
};

export const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setProject: (state, action: PayloadAction<Project>) => {
      state.currentProject = action.payload;
      state.error = null;
    },
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
      state.error = null;
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.push(action.payload);
      state.currentProject = action.payload;
      state.error = null;
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.projects[index] = action.payload;
        if (state.currentProject?.id === action.payload.id) {
          state.currentProject = action.payload;
        }
      }
      state.error = null;
    },
    deleteProject: (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter(p => p.id !== action.payload);
      if (state.currentProject?.id === action.payload) {
        state.currentProject = null;
      }
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    addCharacter: (state, action: PayloadAction<Character>) => {
      if (state.currentProject) {
        state.currentProject.characters.push(action.payload);
      }
    },
    updateCharacter: (state, action: PayloadAction<Character>) => {
      if (state.currentProject) {
        const index = state.currentProject.characters.findIndex(
          c => c.id === action.payload.id
        );
        if (index !== -1) {
          state.currentProject.characters[index] = action.payload;
        }
      }
    },
    deleteCharacter: (state, action: PayloadAction<string>) => {
      if (state.currentProject) {
        state.currentProject.characters =
          state.currentProject.characters.filter(c => c.id !== action.payload);
      }
    },
    addRelationship: (state, action: PayloadAction<Relationship>) => {
      if (state.currentProject) {
        state.currentProject.relationships.push(action.payload);
      }
    },
    updateRelationship: (state, action: PayloadAction<Relationship>) => {
      if (state.currentProject) {
        const index = state.currentProject.relationships.findIndex(
          r => r.targetId === action.payload.targetId
        );
        if (index !== -1) {
          state.currentProject.relationships[index] = action.payload;
        }
      }
    },
    deleteRelationship: (state, action: PayloadAction<string>) => {
      if (state.currentProject) {
        state.currentProject.relationships =
          state.currentProject.relationships.filter(
            r => r.targetId !== action.payload
          );
      }
    },
    addTheme: (state, action: PayloadAction<Theme>) => {
      if (state.currentProject) {
        state.currentProject.themes.push(action.payload);
      }
    },
    updateTheme: (state, action: PayloadAction<Theme>) => {
      if (state.currentProject) {
        const index = state.currentProject.themes.findIndex(
          t => t.name === action.payload.name
        );
        if (index !== -1) {
          state.currentProject.themes[index] = action.payload;
        }
      }
    },
    deleteTheme: (state, action: PayloadAction<string>) => {
      if (state.currentProject) {
        state.currentProject.themes = state.currentProject.themes.filter(
          t => t.name !== action.payload
        );
      }
    },
  },
});

export const {
  setProject,
  setProjects,
  addProject,
  updateProject,
  deleteProject,
  setLoading,
  setError,
  addCharacter,
  updateCharacter,
  deleteCharacter,
  addRelationship,
  updateRelationship,
  deleteRelationship,
  addTheme,
  updateTheme,
  deleteTheme,
} = projectSlice.actions;

export default projectSlice.reducer;
