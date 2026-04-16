import * as monaco from 'monaco-editor';
import React from 'react';
import { editorConfig } from './config/editorConfig';

interface MonacoEditorProps {
  content: string;
  onChange: (content: string) => void;
  onCursorChange: (position: { line: number; column: number }) => void;
  onEditorMount: (editor: monaco.editor.IStandaloneCodeEditor) => void;
}

export const MonacoEditor: React.FC<MonacoEditorProps> = ({
  content,
  onChange,
  onCursorChange,
  onEditorMount,
}) => {
  const editorRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!editorRef.current) return;

    const editor = monaco.editor.create(editorRef.current, {
      ...editorConfig,
      value: content,
      language: 'markdown',
    });

    editor.onDidChangeModelContent(() => {
      onChange(editor.getValue());
    });

    editor.onDidChangeCursorPosition(e => {
      onCursorChange({
        line: e.position.lineNumber,
        column: e.position.column,
      });
    });

    onEditorMount(editor);

    return () => editor.dispose();
  }, []);

  return <div ref={editorRef} className="monaco-editor" />;
};
