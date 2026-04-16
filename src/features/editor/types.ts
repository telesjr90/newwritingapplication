import { editor, IStandaloneCodeEditor } from 'monaco-editor';

export interface TextAnalysis {
  readability: {
    score: number;
    level: string;
    suggestions: string[];
  };
  style: {
    passiveVoice: number;
    sentenceLengthVariation: number;
    suggestions: string[];
  };
  structure: {
    paragraphCount: number;
    sentenceCount: number;
    suggestions: string[];
  };
  emotions: {
    dominant: string;
    intensity: number;
    suggestions: string[];
  };
}

export interface AnalysisFeedback {
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  details?: string;
}

export interface EditorConfig {
  options: {
    fontSize: number;
    theme: string;
    wordWrap: 'on' | 'off';
    minimap: {
      enabled: boolean;
    };
    lineNumbers: 'on' | 'off';
    readOnly: boolean;
  };
}

export interface EditorState {
  fontSize: number;
  theme: string;
  wordWrap: boolean;
  minimapEnabled: boolean;
  lineNumbers: boolean;
  readOnly: boolean;
  content: string;
  selection: editor.ISelection | null;
  isLoading: boolean;
  isSaved: boolean;
  lastSaved: Date | null;
  collaborators: string[];
  history: string[];
  scrollPosition?: editor.IScrollPosition;
  viewState?: editor.IViewState;
  stats: EditorStats;
  isDirty: boolean;
  isFocusMode: boolean;
}

export type { EditorConfig as IEditorConfig };

export type FormatAction =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberList'
  | 'quote';

export interface EditorInstance {
  editor: editor.IStandaloneCodeEditor;
  container: HTMLElement;
}

export interface EditorTheme {
  name: string;
  label: string;
  colors: {
    background: string;
    foreground: string;
    cursor: string;
    selection: string;
    lineNumbers: string;
    lineHighlight: string;
  };
}

export interface EditorSettings {
  theme: string;
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  minimap: boolean;
  lineNumbers: 'on' | 'off' | 'relative';
  rulers: number[];
  tabSize: number;
  insertSpaces: boolean;
  autoSave: boolean;
  autoSaveInterval: number;
  formatOnSave: boolean;
  formatOnPaste: boolean;
  formatOnType: boolean;
}

export interface DocumentSegment {
  id: string;
  content: string;
  index: number;
}

export interface DocumentManagerConfig {
  segmentSize: number;
  loadThreshold: number;
  memoryWarningThreshold: number;
  checkInterval: number;
}

export interface DocumentManager {
  initialize: (content: string) => void;
  getSegment: (index: number) => DocumentSegment | null;
  updateSegment: (index: number, content: string) => void;
  getAllContent: () => string;
  cleanup: () => void;
}

export interface MemoryManagerConfig {
  maxHeapSize: number;
  gcThreshold: number;
  enableAutoCleanup: boolean;
  cleanupInterval: number;
  cacheLimit: number;
}

export interface MemoryManager {
  checkMemoryUsage: () => number;
  cleanup: () => void;
  dispose: () => void;
}

export interface EditorStats {
  words: number;
  sentences: number;
  paragraphs: number;
  readingLevel: string;
  readability: {
    grade: number;
    level: string;
  };
  writingStyle: string;
  references: Reference[];
}

export interface EditorToolbarProps {
  onSave: () => void;
  onFocusMode: () => void;
  onUpload: () => void;
  isSaved: boolean;
  isFocusMode: boolean;
}

export interface EditorContextValue {
  state: EditorState;
  editor: IStandaloneCodeEditor | null;
  setContent: (content: string) => void;
  toggleFocusMode: () => void;
  save: () => Promise<void>;
  upload: () => Promise<void>;
}

export interface Reference {
  id: string;
  title: string;
  comment: string;
  selectedText: string;
  textPosition: {
    startLine: number;
    startColumn: number;
    endLine: number;
    endColumn: number;
  };
  files: ReferenceFile[];
  createdAt: Date;
}

export interface ReferenceFile {
  id: string;
  type: 'url' | 'image' | 'text' | 'video' | 'music';
  name: string;
  url: string;
  thumbnailUrl?: string;
}
