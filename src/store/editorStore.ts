import type { editor } from 'monaco-editor';
import { atom } from 'recoil';
import { create } from 'zustand';
import { AnalysisResult, AnalysisService, AnalysisStatus } from '../services/analysisService';

interface EditorState {
  content: string;
  viewState: editor.ICodeEditorViewState | null;
  analysisStatus: AnalysisStatus;
  analysisResult: AnalysisResult | null;
  lastAnalysisUpdate: number;
  error: string | null;

  // Actions
  setContent: (content: string) => void;
  setViewState: (viewState: editor.ICodeEditorViewState) => void;
  analyzeContent: () => Promise<void>;
  setError: (error: string | null) => void;
}

export const useEditorStore = create<EditorState>((set, get) => {
  const analysisService = AnalysisService.getInstance();

  // Subscribe to analysis status changes
  analysisService.subscribe(status => {
    set({ analysisStatus: status });
  });

  return {
    content: '',
    viewState: null,
    analysisStatus: 'idle',
    analysisResult: null,
    lastAnalysisUpdate: 0,
    error: null,

    setContent: (content: string) => {
      set({ content });
      // Trigger analysis after content update
      void get().analyzeContent();
    },

    setViewState: (viewState: editor.ICodeEditorViewState) => {
      set({ viewState });
    },

    analyzeContent: async () => {
      const { content } = get();
      const now = Date.now();

      // Debounce analysis requests (1 second)
      if (now - get().lastAnalysisUpdate < 1000) {
        return;
      }

      try {
        const result = await analysisService.analyzeContent(content);
        set({
          analysisResult: result,
          lastAnalysisUpdate: now,
          error: null,
        });
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Analysis failed',
          analysisStatus: 'error',
        });
      }
    },

    setError: (error: string | null) => set({ error }),
  };
});

export interface FormattingState {
  bold: boolean;
  italic: boolean;
  code: boolean;
  link: boolean;
  bulletList: boolean;
  numberedList: boolean;
  quote: boolean;
  h1: boolean;
  h2: boolean;
  h3: boolean;
}

export interface ShortcutPreferences {
  bold: string;
  italic: string;
  code: string;
  link: string;
  bulletList: string;
  numberedList: string;
  quote: string;
  h1: string;
  h2: string;
  h3: string;
  save: string;
  undo: string;
  redo: string;
}

export const formattingState = atom<FormattingState>({
  key: 'editorFormatting',
  default: {
    bold: false,
    italic: false,
    code: false,
    link: false,
    bulletList: false,
    numberedList: false,
    quote: false,
    h1: false,
    h2: false,
    h3: false,
  },
});

export const shortcutPreferencesState = atom<ShortcutPreferences>({
  key: 'editorShortcuts',
  default: {
    bold: 'Ctrl+B',
    italic: 'Ctrl+I',
    code: 'Ctrl+`',
    link: 'Ctrl+K',
    bulletList: 'Ctrl+U',
    numberedList: 'Ctrl+Shift+7',
    quote: 'Ctrl+Shift+.',
    h1: 'Ctrl+1',
    h2: 'Ctrl+2',
    h3: 'Ctrl+3',
    save: 'Ctrl+S',
    undo: 'Ctrl+Z',
    redo: 'Ctrl+Shift+Z',
  },
});
