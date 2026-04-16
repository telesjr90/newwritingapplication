import type { editor } from 'monaco-editor';
import { EditorTheme } from '@/services/types/editor';

export interface EditorConfig {
  theme: EditorTheme;
  fontSize: number;
  lineNumbers: 'on' | 'off' | 'relative';
  wordWrap: 'on' | 'off' | 'wordWrapColumn';
  minimap: { enabled: boolean };
  autoSave: boolean;
  tabSize: number;
}

const defaultConfig: EditorConfig = {
  theme: 'vs-dark',
  fontSize: 14,
  lineNumbers: 'on',
  wordWrap: 'on',
  minimap: { enabled: true },
  autoSave: true,
  tabSize: 2,
};

export const getEditorOptions = (
  config: Partial<EditorConfig> = {}
): editor.IStandaloneEditorConstructionOptions => {
  const mergedConfig = { ...defaultConfig, ...config };

  return {
    theme: mergedConfig.theme,
    fontSize: mergedConfig.fontSize,
    lineNumbers: mergedConfig.lineNumbers,
    wordWrap: mergedConfig.wordWrap,
    minimap: mergedConfig.minimap,
    tabSize: mergedConfig.tabSize,
    automaticLayout: true,
    scrollBeyondLastLine: false,
    renderWhitespace: 'selection',
    contextmenu: true,
    quickSuggestions: true,
    folding: true,
    renderLineHighlight: 'all',
    scrollbar: {
      verticalScrollbarSize: 10,
      horizontalScrollbarSize: 10,
    },
  };
};
