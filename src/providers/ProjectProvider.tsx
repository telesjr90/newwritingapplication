import React, { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Project, ProjectContextActions, ProjectContextState } from './types';

type ProjectAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: Error | null }
  | { type: 'SET_PROJECTS'; payload: Project[] }
  | { type: 'SET_CURRENT_PROJECT'; payload: Project | null }
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: { id: string; updates: Partial<Project> } }
  | { type: 'DELETE_PROJECT'; payload: string };

const initialState: ProjectContextState = {
  projects: [],
  currentProject: null,
  isLoading: true,
  error: null,
};

const ProjectContext = createContext<(ProjectContextState & ProjectContextActions) | null>(null);

function projectReducer(state: ProjectContextState, action: ProjectAction): ProjectContextState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_PROJECTS':
      return { ...state, projects: action.payload };
    case 'SET_CURRENT_PROJECT':
      return { ...state, currentProject: action.payload };
    case 'ADD_PROJECT':
      return {
        ...state,
        projects: [...state.projects, action.payload],
        currentProject: action.payload,
      };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map(project =>
          project.id === action.payload.id
            ? { ...project, ...action.payload.updates, updatedAt: Date.now() }
            : project
        ),
        currentProject:
          state.currentProject?.id === action.payload.id
            ? { ...state.currentProject, ...action.payload.updates, updatedAt: Date.now() }
            : state.currentProject,
      };
    case 'DELETE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter(project => project.id !== action.payload),
        currentProject: state.currentProject?.id === action.payload ? null : state.currentProject,
      };
    default:
      return state;
  }
}

const STORAGE_KEY = 'project_state';
const BATCH_DELAY = 1000; // 1 second delay for batching

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(projectReducer, initialState);
  const batchTimeoutRef = React.useRef<NodeJS.Timeout>();
  const pendingUpdatesRef = React.useRef<Array<{ id: string; updates: Partial<Project> }>>([]);

  // Load projects from storage on mount
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
          const { projects, currentProjectId } = JSON.parse(storedData);
          dispatch({ type: 'SET_PROJECTS', payload: projects });
          if (currentProjectId) {
            const currentProject = projects.find((p: Project) => p.id === currentProjectId);
            if (currentProject) {
              dispatch({ type: 'SET_CURRENT_PROJECT', payload: currentProject });
            }
          }
        }
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error as Error });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    void loadProjects();
  }, []);

  // Save state to storage whenever it changes
  useEffect(() => {
    if (!state.isLoading) {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            projects: state.projects,
            currentProjectId: state.currentProject?.id,
          })
        );
      } catch (error) {
        console.error('Failed to save projects to storage:', error);
      }
    }
  }, [state.projects, state.currentProject]);

  const validateProject = useCallback((project: Partial<Project>): string[] => {
    const errors: string[] = [];

    if (!project.name?.trim()) {
      errors.push('Project name is required');
    }

    if (project.name && project.name.length > 100) {
      errors.push('Project name must be less than 100 characters');
    }

    if (project.description && project.description.length > 500) {
      errors.push('Project description must be less than 500 characters');
    }

    return errors;
  }, []);

  const createProject = useCallback(
    async (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> => {
      const errors = validateProject(project);
      if (errors.length > 0) {
        throw new Error(errors.join(', '));
      }

      const timestamp = Date.now();
      const newProject: Project = {
        ...project,
        id: uuidv4(),
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      dispatch({ type: 'ADD_PROJECT', payload: newProject });
      return newProject;
    },
    [validateProject]
  );

  const updateProject = useCallback(
    async (id: string, updates: Partial<Project>): Promise<void> => {
      const errors = validateProject(updates);
      if (errors.length > 0) {
        throw new Error(errors.join(', '));
      }

      dispatch({ type: 'UPDATE_PROJECT', payload: { id, updates } });
    },
    [validateProject]
  );

  const deleteProject = useCallback(async (id: string): Promise<void> => {
    dispatch({ type: 'DELETE_PROJECT', payload: id });
  }, []);

  const setCurrentProject = useCallback(
    async (id: string): Promise<void> => {
      const project = state.projects.find(p => p.id === id);
      if (!project) {
        throw new Error('Project not found');
      }
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: project });
    },
    [state.projects]
  );

  const batchUpdate = useCallback(
    async (updates: Array<{ id: string; updates: Partial<Project> }>): Promise<void> => {
      // Add updates to pending queue
      pendingUpdatesRef.current = [...pendingUpdatesRef.current, ...updates];

      // Clear existing timeout
      if (batchTimeoutRef.current) {
        clearTimeout(batchTimeoutRef.current);
      }

      // Set new timeout to process batch
      batchTimeoutRef.current = setTimeout(() => {
        const batchUpdates = pendingUpdatesRef.current;
        pendingUpdatesRef.current = [];

        // Process all updates in batch
        batchUpdates.forEach(({ id, updates }) => {
          dispatch({ type: 'UPDATE_PROJECT', payload: { id, updates } });
        });
      }, BATCH_DELAY);
    },
    []
  );

  const value = {
    ...state,
    createProject,
    updateProject,
    deleteProject,
    setCurrentProject,
    validateProject,
    batchUpdate,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
