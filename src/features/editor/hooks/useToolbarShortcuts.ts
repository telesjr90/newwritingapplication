import { shortcutPreferencesState } from '@/store/editorStore';
import { useCallback, useEffect } from 'react';
import { useRecoilValue } from 'recoil';

interface ShortcutHandler {
  [key: string]: () => void;
}

export const useToolbarShortcuts = (handlers: ShortcutHandler) => {
  const shortcuts = useRecoilValue(shortcutPreferencesState);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isCtrlOrCmd = event.ctrlKey || event.metaKey;
      if (!isCtrlOrCmd) {
        return;
      }

      // Create a shortcut string from the event
      const shortcutKey = `${isCtrlOrCmd ? 'Ctrl+' : ''}${
        event.shiftKey ? 'Shift+' : ''
      }${event.key.toUpperCase()}`;

      // Find matching shortcut in preferences
      const shortcutEntry = Object.entries(shortcuts).find(([_, value]) => value === shortcutKey);
      if (!shortcutEntry) {
        return;
      }

      const [action] = shortcutEntry;
      const handler = handlers[action];

      if (handler) {
        event.preventDefault();
        handler();
      }
    },
    [handlers, shortcuts]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

export default useToolbarShortcuts;
