import { editor } from 'monaco-editor';

export const DEFAULT_EDITOR_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  fontSize: 14,
  fontFamily: "'Fira Code', Consolas, 'Courier New', monospace",
  lineNumbers: 'on',
  minimap: {
    enabled: true,
    scale: 2,
  },
  wordWrap: 'on',
  wrappingStrategy: 'advanced',
  folding: true,
  foldingStrategy: 'indentation',
  automaticLayout: true,
  tabSize: 2,
  scrollBeyondLastLine: false,
  renderWhitespace: 'selection',
  renderLineHighlight: 'all',
  scrollbar: {
    verticalScrollbarSize: 12,
    horizontalScrollbarSize: 12,
  },
  suggest: {
    showWords: true,
    snippetsPreventQuickSuggestions: false,
  },
};

export const EDITOR_THEMES = {
  light: 'vs',
  dark: 'vs-dark',
} as const;

export type EditorTheme = keyof typeof EDITOR_THEMES;

export const getEditorTheme = (theme: EditorTheme): string => EDITOR_THEMES[theme];

export const SUPPORTED_LANGUAGES = ['markdown', 'plaintext', 'text'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const isLanguageSupported = (language: string): language is SupportedLanguage => {
  return SUPPORTED_LANGUAGES.includes(language as SupportedLanguage);
};

export const defaultConfig = {
  theme: 'light' as EditorTheme,
  fontSize: 14,
  lineNumbers: true,
  wordWrap: 'on' as const,
  formatOnType: true,
  suggestOnTriggerCharacters: true,
  minimap: {
    enabled: false,
  },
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
