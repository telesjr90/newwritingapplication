import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import {
  ServiceConfig,
  ServiceHealthResult,
  ServiceLifecycle,
  createServiceFactory,
} from '../types/service';

// @ts-ignore
self.MonacoEnvironment = {
  getWorker(_: any, label: string) {
    switch (label) {
      case 'json':
        return new jsonWorker();
      case 'css':
      case 'scss':
      case 'less':
        return new cssWorker();
      case 'html':
      case 'handlebars':
      case 'razor':
        return new htmlWorker();
      case 'typescript':
      case 'javascript':
        return new tsWorker();
      default:
        return new editorWorker();
    }
  },
};

interface EditorInstance {
  editor: monaco.editor.IStandaloneCodeEditor;
  model: monaco.editor.ITextModel;
  disposables: monaco.IDisposable[];
}

class MonacoEditorService implements ServiceLifecycle {
  private config: ServiceConfig['editor'] = {};
  private instances: Map<string, EditorInstance> = new Map();
  private initialized = false;
  private defaultOptions: monaco.editor.IStandaloneEditorConstructionOptions = {
    fontSize: 14,
    lineHeight: 21,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    renderWhitespace: 'selection',
    wordWrap: 'on',
  };

  async initialize(config?: ServiceConfig): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.config = config?.editor || {};

    try {
      await this.setupThemes();
      await this.configureDefaults();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize Monaco editor:', error);
      throw error;
    }
  }

  private async setupThemes(): Promise<void> {
    // Define light theme
    monaco.editor.defineTheme('light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#ffffff',
        'editor.foreground': '#000000',
        'editor.lineHighlightBackground': '#f0f0f0',
        'editor.selectionBackground': '#add6ff',
        'editorCursor.foreground': '#000000',
        'editorWhitespace.foreground': '#d0d0d0',
      },
    });

    // Define dark theme
    monaco.editor.defineTheme('dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1e1e1e',
        'editor.foreground': '#d4d4d4',
        'editor.lineHighlightBackground': '#2d2d2d',
        'editor.selectionBackground': '#264f78',
        'editorCursor.foreground': '#ffffff',
        'editorWhitespace.foreground': '#404040',
      },
    });

    // Apply custom theme if provided
    if (this.config.theme) {
      monaco.editor.defineTheme('custom', this.config.theme);
      monaco.editor.setTheme('custom');
    }
  }

  private async configureDefaults(): Promise<void> {
    // Update default options with config
    this.defaultOptions = {
      ...this.defaultOptions,
      ...this.config.options,
    };

    // Configure languages
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false,
    });

    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ESNext,
      allowNonTsExtensions: true,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      module: monaco.languages.typescript.ModuleKind.ESNext,
      noEmit: true,
      esModuleInterop: true,
      jsx: monaco.languages.typescript.JsxEmit.React,
      reactNamespace: 'React',
      allowJs: true,
      typeRoots: ['node_modules/@types'],
    });
  }

  createEditor(
    container: HTMLElement,
    options: monaco.editor.IStandaloneEditorConstructionOptions = {}
  ): monaco.editor.IStandaloneCodeEditor {
    if (!this.initialized) {
      throw new Error('Monaco editor service not initialized');
    }

    const mergedOptions = {
      ...this.defaultOptions,
      ...options,
    };

    const editor = monaco.editor.create(container, mergedOptions);
    const model = editor.getModel();

    if (!model) {
      throw new Error('Failed to create editor model');
    }

    const instance: EditorInstance = {
      editor,
      model,
      disposables: [],
    };

    const id = Math.random().toString(36).substring(7);
    this.instances.set(id, instance);

    return editor;
  }

  async dispose(): Promise<void> {
    if (!this.initialized) {
      return;
    }

    // Dispose all editor instances
    for (const [id, instance] of this.instances) {
      instance.disposables.forEach(d => d.dispose());
      instance.editor.dispose();
      instance.model.dispose();
      this.instances.delete(id);
    }

    this.initialized = false;
  }

  async getHealth(): Promise<ServiceHealthResult> {
    if (!this.initialized) {
      return {
        status: 'unhealthy',
        message: 'Monaco editor service not initialized',
      };
    }

    try {
      // Check if Monaco is available
      if (typeof monaco === 'undefined') {
        return {
          status: 'unhealthy',
          message: 'Monaco editor not loaded',
        };
      }

      return {
        status: 'healthy',
        message: 'Monaco editor service is operational',
        details: {
          activeInstances: this.instances.size,
          initialized: this.initialized,
        },
      };
    } catch (error) {
      return {
        status: 'degraded',
        message: 'Monaco editor service experiencing issues',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }
}

export const monacoEditorService = createServiceFactory<MonacoEditorService>(config => {
  const service = new MonacoEditorService();
  if (config) {
    void service.initialize(config);
  }
  return service;
});

// Initialize Monaco editor with custom settings
export function initializeMonaco() {
  // Define custom theme
  monaco.editor.defineTheme('project-bolt-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'heading', foreground: '1a56db', fontStyle: 'bold' },
      { token: 'strong', fontStyle: 'bold' },
      { token: 'emphasis', fontStyle: 'italic' },
      { token: 'link', foreground: '2563eb' },
      { token: 'list', foreground: '4b5563' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#1f2937',
      'editor.lineHighlightBackground': '#f3f4f6',
      'editorCursor.foreground': '#3b82f6',
      'editor.selectionBackground': '#bfdbfe',
      'editor.inactiveSelectionBackground': '#e5e7eb',
    },
  });

  monaco.editor.defineTheme('project-bolt-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'heading', foreground: '60a5fa', fontStyle: 'bold' },
      { token: 'strong', fontStyle: 'bold' },
      { token: 'emphasis', fontStyle: 'italic' },
      { token: 'link', foreground: '3b82f6' },
      { token: 'list', foreground: '9ca3af' },
    ],
    colors: {
      'editor.background': '#1f2937',
      'editor.foreground': '#f3f4f6',
      'editor.lineHighlightBackground': '#374151',
      'editorCursor.foreground': '#60a5fa',
      'editor.selectionBackground': '#3b82f6',
      'editor.inactiveSelectionBackground': '#4b5563',
    },
  });

  // Configure markdown language
  monaco.languages.register({ id: 'markdown' });
  monaco.languages.setMonarchTokensProvider('markdown', {
    tokenizer: {
      root: [
        [/^#.*/, 'heading'],
        [/\*\*([^*]|\*[^*])*\*\*/, 'strong'],
        [/\*([^*])*\*/, 'emphasis'],
        [/_([^_])*_/, 'emphasis'],
        [/`[^`]*`/, 'code'],
        [/\[([^\]]*)\]\(([^)]*)\)/, 'link'],
        [/^\s*[-*+]\s.*$/, 'list'],
        [/^\s*\d+\.\s.*$/, 'list'],
      ],
    },
  });

  // Configure markdown completion
  monaco.languages.registerCompletionItemProvider('markdown', {
    provideCompletionItems: (model, position) => {
      const suggestions = [
        {
          label: 'bold',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '**${1:text}**',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Bold text',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'italic',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '*${1:text}*',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Italic text',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'heading',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '# ${1:heading}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Heading',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'link',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '[${1:text}](${2:url})',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Link',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'code',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '`${1:code}`',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Inline code',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'codeblock',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '```${1:language}\n${2:code}\n```',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Code block',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
      ];

      return { suggestions };
    },
  });
}
