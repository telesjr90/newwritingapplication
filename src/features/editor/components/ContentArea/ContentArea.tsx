import React, { useCallback, useEffect, useRef } from 'react';
import type { ContentAreaProps } from '@/features/editor/types';
import styles from '@/features/editor/components/ContentArea/ContentArea.module.scss';

export const ContentArea: React.FC<ContentAreaProps> = ({
  content,
  selection,
  onChange,
  onSelectionChange,
  readOnly = false,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  const handleInput = useCallback((event: React.FormEvent<HTMLDivElement>) => {
    const newContent = event.currentTarget.textContent || '';
    onChange(newContent);
  }, [onChange]);

  const handleSelectionChange = useCallback(() => {
    const selection = window.getSelection();
    if (selection && editorRef.current) {
      const start = selection.anchorOffset;
      const end = selection.focusOffset;
      onSelectionChange([start, end]);
    }
  }, [onSelectionChange]);

  useEffect(() => {
    const editor = editorRef.current;
    if (editor) {
      editor.textContent = content;
    }
  }, [content]);

  return (
    <div className={styles.contentArea}>
      <div
        ref={editorRef}
        className={styles.editor}
        contentEditable={!readOnly}
        onInput={handleInput}
        onSelect={handleSelectionChange}
        suppressContentEditableWarning
      />
    </div>
  );
};
