import { ContentArea } from '@/features/editor/components/ContentArea/ContentArea';
import styles from '@/features/editor/components/Editor/Editor.module.scss';
import { EditorToolbar } from '@/features/editor/components/EditorToolbar/EditorToolbar';
import { EditorStatusBar } from '@/features/editor/components/StatusBar/StatusBar';
import type { EditorPresenterProps } from '@/features/editor/types';
import React from 'react';

export const EditorPresenter: React.FC<EditorPresenterProps> = ({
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
  readOnly,
}) => {
  const handleFormatClick = (format: string) => {
    // Implement format handling
  };

  return (
    <div className={styles.editor}>
      <EditorToolbar
        selection={selection}
        onFormatClick={handleFormatClick}
        onUndoClick={onUndo}
        onRedoClick={onRedo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      <ContentArea
        content={content}
        selection={selection}
        onChange={onContentChange}
        onSelectionChange={onSelectionChange}
        readOnly={readOnly}
      />
      <EditorStatusBar
        isLoading={isLoading}
        isSaved={isSaved}
        lastSaved={lastSaved}
        collaborators={collaborators}
      />
    </div>
  );
};
