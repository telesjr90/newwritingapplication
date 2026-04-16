import React from 'react';
import { useEditorState } from '../../hooks/useEditorState';
import { MonacoEditor } from './MonacoEditor';
import { StatusBar } from './StatusBar';
import { Toolbar } from './Toolbar';

interface EditorContainerProps {
  initialContent?: string;
  onChange?: (content: string) => void;
}

export const EditorContainer: React.FC<EditorContainerProps> = ({
  initialContent = '',
  onChange,
}) => {
  const {
    content,
    cursorPosition,
    editorInstance,
    handleContentChange,
    handleCursorChange,
    setEditorInstance
  } = useEditorState(initialContent, onChange);

  return (
    <div className="editor-container">
      <Toolbar
        editor={editorInstance}
        onFormatClick={(format) => {/* format handling */}}
      />
      <div className="monaco-editor-wrapper">
        <MonacoEditor
          content={content}
          onChange={handleContentChange}
          onCursorChange={handleCursorChange}
          onEditorMount={setEditorInstance}
        />
      </div>
      <StatusBar
        position={cursorPosition}
        editingStatus="editing" // or other states like "saving", "saved"
      />
    </div>
  );
};
