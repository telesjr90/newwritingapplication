import type { editor } from 'monaco-editor';
import type { Project } from './project';

export type EditorTheme = 'vs' | 'vs-dark' | 'hc-black';

export interface EditorState {
  content: string;
  selection: editor.ISelection | null;
  scrollPosition: editor.IScrollPosition;
  history: EditorHistory;
  isDirty: boolean;
  isSaving: boolean;
}

export interface EditorHistory {
  undoStack: string[];
  redoStack: string[];
  lastSavedState: string | null;
}

export interface EditorContextState {
  editor: editor.IStandaloneCodeEditor | null;
  state: EditorState;
  project: Project | null;
  isLoading: boolean;
  error: Error | null;
}

export interface EditorContextActions {
  initializeEditor: (element: HTMLElement, project: Project) => Promise<void>;
  updateContent: (content: string) => void;
  saveContent: () => Promise<void>;
  undo: () => void;
  redo: () => void;
  dispose: () => void;
  setProject: (project: Project) => void;
}

export interface EditorOptions extends editor.IStandaloneEditorConstructionOptions {
  autoSave?: boolean;
  autoSaveInterval?: number;
}

export type EditorContextValue = EditorContextState & EditorContextActions;

export interface EditorChangeEvent {
  content: string;
  event: editor.IModelContentChangedEvent;
}

export interface EditorInstance {
  editor: editor.IStandaloneCodeEditor;
  model: editor.ITextModel;
}

export interface EditorProps {
  content: string;
  onChange?: (content: string) => void;
  onSave?: () => void;
  readOnly?: boolean;
  language?: string;
  theme?: EditorTheme;
  options?: Partial<editor.IStandaloneEditorConstructionOptions>;
}

export interface TextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onAnalyze: () => void;
  wordCount: number;
  readingTime: number;
}

export interface EditorStatusBarProps {
  wordCount: number;
  readingTime: number;
  isAnalyzing: boolean;
}

export interface EditorCommand {
  id: string;
  keybinding: number;
  handler: () => void;
}

export interface EditorConfig {
  theme: 'light' | 'dark';
  fontSize: number;
  lineNumbers: boolean;
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  formatOnType: boolean;
  suggestOnTriggerCharacters: boolean;
  minimap: {
    enabled: boolean;
  };
}
