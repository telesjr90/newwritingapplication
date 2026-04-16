import { useCallback, useEffect } from 'react';
import { FormatAction } from '../types';

interface EditorShortcutsProps {
  onFormat?: (action: FormatAction) => void;
  onSave?: () => void;
  onFocusMode?: () => void;
  onFileUpload?: () => void;
}

export const useEditorShortcuts = ({
  onFormat,
  onSave,
  onFocusMode,
  onFileUpload,
}: EditorShortcutsProps) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const { key, ctrlKey, metaKey, altKey, shiftKey } = event;

      // Handle format shortcuts
      if (ctrlKey || metaKey) {
        switch (key.toLowerCase()) {
          case 'b':
            event.preventDefault();
            onFormat?.('bold');
            break;
          case 'i':
            event.preventDefault();
            onFormat?.('italic');
            break;
          case 'u':
            event.preventDefault();
            onFormat?.('underline');
            break;
          case 's':
            event.preventDefault();
            onSave?.();
            break;
          case 'o':
            event.preventDefault();
            onFileUpload?.();
            break;
        }
      }

      // Handle heading shortcuts (Ctrl+Alt+number)
      if ((ctrlKey || metaKey) && altKey) {
        switch (key) {
          case '1':
            event.preventDefault();
            onFormat?.('heading1');
            break;
          case '2':
            event.preventDefault();
            onFormat?.('heading2');
            break;
          case '3':
            event.preventDefault();
            onFormat?.('heading3');
            break;
        }
      }

      // Handle list shortcuts (Ctrl+Shift+number)
      if ((ctrlKey || metaKey) && shiftKey) {
        switch (key) {
          case '7':
            event.preventDefault();
            onFormat?.('numberList');
            break;
          case '8':
            event.preventDefault();
            onFormat?.('bulletList');
            break;
          case 'x':
            event.preventDefault();
            onFormat?.('strikethrough');
            break;
          case 'q':
            event.preventDefault();
            onFormat?.('quote');
            break;
        }
      }

      // Handle focus mode (F11)
      if (key === 'F11') {
        event.preventDefault();
        onFocusMode?.();
      }
    },
    [onFormat, onSave, onFocusMode, onFileUpload]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return { handleKeyDown };
};
