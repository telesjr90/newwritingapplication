import React from 'react';
import { useEditor } from '@/features/editor/hooks/useEditor';
import type { EditorProps } from '@/features/editor/types';
import { EditorPresenter } from '@/features/editor/components/Editor/Editor.presenter';

export const EditorContainer: React.FC<EditorProps> = (props) => {
  const {
    content,
    selection,
    isLoading,
    isSaved,
    lastSaved,
    collaborators,
    onContentChange,
    onSelectionChange,
    onSave,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
  } = useEditor(props);

  return (
    <EditorPresenter
      {...props}
      content={content}
      selection={selection}
      isLoading={isLoading}
      isSaved={isSaved}
      lastSaved={lastSaved}
      collaborators={collaborators}
      onContentChange={onContentChange}
      onSelectionChange={onSelectionChange}
      onSave={onSave}
      onUndo={onUndo}
      onRedo={onRedo}
      canUndo={canUndo}
      canRedo={canRedo}
    />
  );
};
