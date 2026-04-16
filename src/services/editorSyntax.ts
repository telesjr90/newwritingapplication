import type { editor, languages } from 'monaco-editor';

export interface SyntaxConfig {
  language: string;
  theme?: string;
  customTokens?: languages.IMonarchLanguage;
}

export const registerMarkdownLanguage = (
  monaco: typeof import('monaco-editor')
) => {
  // Register a custom markdown language with enhanced features
  monaco.languages.register({ id: 'enhanced-markdown' });

  monaco.languages.setMonarchTokensProvider('enhanced-markdown', {
    defaultToken: '',
    tokenizer: {
      root: [
        // Headers
        [/^(#{1,6})\s+(.*)$/, 'heading'],

        // Emphasis
        [/\*\*([^*]+)\*\*/, 'strong'],
        [/\*([^*]+)\*/, 'emphasis'],
        [/_([^_]+)_/, 'emphasis'],
        [/~~([^~]+)~~/, 'strikethrough'],

        // Lists
        [/^(\s*)([-*+]|\d+\.)\s+/, 'list'],

        // Links and Images
        [/\[([^\]]+)\]\(([^)]+)\)/, 'link'],
        [/!\[([^\]]+)\]\(([^)]+)\)/, 'image'],

        // Code blocks
        [/```[\s\S]*?```/, 'code'],
        [/`[^`]+`/, 'code'],

        // Blockquotes
        [/^>\s+.*$/, 'quote'],

        // Custom story elements
        [/\{\{character:([^}]+)\}\}/, 'character-ref'],
        [/\{\{scene:([^}]+)\}\}/, 'scene-ref'],
        [/\{\{note:([^}]+)\}\}/, 'note'],
      ],
    },
  });
};

export const createWritingTheme = (
  monaco: typeof import('monaco-editor')
): editor.IStandaloneThemeData => {
  return {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'heading', foreground: '569CD6', fontStyle: 'bold' },
      { token: 'strong', foreground: 'DCDCAA', fontStyle: 'bold' },
      { token: 'emphasis', foreground: 'DCDCAA', fontStyle: 'italic' },
      {
        token: 'strikethrough',
        foreground: '808080',
        fontStyle: 'strikethrough',
      },
      { token: 'list', foreground: 'CE9178' },
      { token: 'link', foreground: '4EC9B0' },
      { token: 'image', foreground: '4EC9B0' },
      { token: 'code', foreground: 'D4D4D4', background: '1E1E1E' },
      { token: 'quote', foreground: '608B4E', fontStyle: 'italic' },
      { token: 'character-ref', foreground: 'C586C0' },
      { token: 'scene-ref', foreground: '9CDCFE' },
      { token: 'note', foreground: 'FFD700' },
    ],
    colors: {
      'editor.background': '#1E1E1E',
      'editor.foreground': '#D4D4D4',
      'editor.lineHighlightBackground': '#2D2D2D',
      'editor.selectionBackground': '#264F78',
      'editor.inactiveSelectionBackground': '#3A3D41',
    },
  };
};

export const configureEditorSyntax = (
  monaco: typeof import('monaco-editor'),
  config: SyntaxConfig
) => {
  if (config.language === 'enhanced-markdown') {
    registerMarkdownLanguage(monaco);
  }

  if (config.theme) {
    monaco.editor.defineTheme('writing-theme', createWritingTheme(monaco));
    monaco.editor.setTheme('writing-theme');
  }

  if (config.customTokens) {
    monaco.languages.setMonarchTokensProvider(
      config.language,
      config.customTokens
    );
  }
};
