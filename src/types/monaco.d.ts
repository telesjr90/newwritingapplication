/// <reference types="monaco-editor" />

declare module 'monaco-editor' {
  export * from 'monaco-editor/esm/vs/editor/editor.api';
}

declare module '@monaco-editor/react' {
  import { editor } from 'monaco-editor';
  import { FC } from 'react';

  export interface EditorProps {
    defaultValue?: string;
    value?: string;
    language?: string;
    theme?: string;
    options?: editor.IStandaloneEditorConstructionOptions;
    overrideServices?: editor.IEditorOverrideServices;
    onChange?: (
      value: string | undefined,
      ev: editor.IModelContentChangedEvent
    ) => void;
    onMount?: (
      editor: editor.IStandaloneCodeEditor,
      monaco: typeof import('monaco-editor')
    ) => void;
    loading?: React.ReactNode;
  }

  export const Editor: FC<EditorProps>;
}
