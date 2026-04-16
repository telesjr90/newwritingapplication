import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';

export function initMonaco() {
  // Configure Monaco theme
  monaco.editor.defineTheme('customTheme', {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#ffffff',
    },
  });

  // Set as default theme
  monaco.editor.setTheme('customTheme');

  return monaco;
}

export function createEditor(
  container: HTMLElement,
  value: string = '',
  language: string = 'typescript'
) {
  return monaco.editor.create(container, {
    value,
    language,
    minimap: { enabled: false },
    automaticLayout: true,
    fontSize: 14,
    lineNumbers: 'on',
    scrollBeyondLastLine: false,
    roundedSelection: false,
    readOnly: false,
    theme: 'customTheme',
  });
}

export type MonacoEditor = ReturnType<typeof createEditor>;
export { monaco };
