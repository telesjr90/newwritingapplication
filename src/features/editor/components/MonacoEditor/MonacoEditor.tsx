import Editor, { OnChange, OnMount } from '@monaco-editor/react';
import { editor } from 'monaco-editor';
import React, { useCallback, useRef } from 'react';
import styles from './MonacoEditor.module.scss';

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  theme?: 'light' | 'dark';
  readOnly?: boolean;
  options?: editor.IStandaloneEditorConstructionOptions;
}

const defaultEditorOptions: editor.IStandaloneEditorConstructionOptions = {
  fontSize: 14,
  tabSize: 2,
  scrollBeyondLastLine: false,
  wordWrap: 'on',
  wrappingStrategy: 'advanced',
  minimap: { enabled: true },
  folding: true,
  lineNumbers: 'on',
  renderWhitespace: 'selection',
  automaticLayout: true,
};

export const MonacoEditor: React.FC<MonacoEditorProps> = ({
  value,
  onChange,
  language = 'markdown',
  theme = 'light',
  readOnly = false,
  options = {},
}) => {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleEditorDidMount: OnMount = useCallback(
    (editor: editor.IStandaloneCodeEditor) => {
      editorRef.current = editor;

      // Configure editor settings
      editor.updateOptions({
        ...defaultEditorOptions,
        ...options,
        readOnly,
      });
    },
    [readOnly, options]
  );

  const handleEditorChange: OnChange = useCallback(
    (value: string | undefined) => {
      onChange(value ?? '');
    },
    [onChange]
  );

  return (
    <div className={styles.editorContainer}>
      <Editor
        height="100%"
        defaultLanguage={language}
        value={value}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        theme={theme === 'dark' ? 'vs-dark' : 'light'}
        options={{
          ...defaultEditorOptions,
          ...options,
          readOnly,
        }}
      />
    </div>
  );
};

export default MonacoEditor;
