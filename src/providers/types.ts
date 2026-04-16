import type { editor } from 'monaco-editor';

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  content: string;
  settings: {
    language: string;
    theme: string;
    fontSize: number;
    lineHeight: number;
    wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  };
}

export interface ProjectContextState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: Error | null;
}

export interface ProjectContextActions {
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  setCurrentProject: (id: string) => Promise<void>;
  validateProject: (project: Partial<Project>) => string[];
  batchUpdate: (updates: Array<{ id: string; updates: Partial<Project> }>) => Promise<void>;
}

export interface EditorState {
  model: editor.ITextModel | null;
  viewState: editor.ICodeEditorViewState | null;
  options: editor.IEditorOptions & editor.IGlobalEditorOptions;
  isDirty: boolean;
  isAutoSaving: boolean;
  lastSavedContent: string | null;
  undoStack: string[];
  redoStack: string[];
}

export interface EditorContextState extends EditorState {
  isReady: boolean;
  error: Error | null;
}

export interface EditorContextActions {
  initializeEditor: (
    element: HTMLElement,
    options?: editor.IStandaloneEditorConstructionOptions
  ) => Promise<void>;
  updateContent: (content: string) => void;
  setOptions: (options: Partial<editor.IEditorOptions>) => void;
  undo: () => void;
  redo: () => void;
  saveContent: () => Promise<void>;
  dispose: () => void;
  clearHistory: () => void;
  formatDocument: () => Promise<void>;
}

export interface StorageOperationResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
}

export interface BatchOperation<T> {
  type: 'create' | 'update' | 'delete';
  data: T;
}

export type ProjectValidationResult = {
  isValid: boolean;
  errors: string[];
};
