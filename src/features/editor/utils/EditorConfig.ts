import { editor } from 'monaco-editor';

export interface IEditorConfig {
  theme: 'light' | 'dark';
  fontSize: number;
  lineNumbers: boolean;
  wordWrap: 'on' | 'off';
  formatOnType: boolean;
  suggestOnTriggerCharacters: boolean;
  minimap: {
    enabled: boolean;
  };
}

export const defaultEditorConfig: editor.IStandaloneEditorConstructionOptions =
  {
    theme: 'vs-light',
    fontSize: 14,
    lineNumbers: 'on',
    wordWrap: 'on',
    minimap: { enabled: false },
    formatOnType: true,
    suggestOnTriggerCharacters: true,
    lineHeight: 1.6,
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    folding: true,
    renderLineHighlight: 'line',
    language: 'markdown',
  };

export const markdownLanguageConfig = {
  comments: {
    blockComment: ['<!--', '-->'],
  },
  brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
  autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '*', close: '*' },
    { open: '_', close: '_' },
    { open: '`', close: '`' },
  ],
  surroundingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '*', close: '*' },
    { open: '_', close: '_' },
    { open: '`', close: '`' },
  ],
};

export type MonacoEditorType = editor.IStandaloneCodeEditor;
