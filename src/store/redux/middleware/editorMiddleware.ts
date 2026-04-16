import { Action } from '@reduxjs/toolkit';
import { EditorAction } from '@/store/redux/types';
import { AppMiddleware } from '@/store/redux/middleware/types';

export const editorMiddleware: AppMiddleware =
  store => next => (action: Action) => {
    // Check if this is an editor action
    if (!action.type?.startsWith('editor/')) {
      return next(action);
    }

    const editorAction = action as EditorAction;

    // Log editor actions
    console.log('Editor action:', editorAction);

    // Handle autosave
    if (editorAction.type === 'editor/contentChanged') {
      const state = store.getState();
      const { autosaveEnabled = false, autosaveInterval = 5 } = state.editor?.preferences ?? {};

      if (autosaveEnabled) {
        // Debounce autosave
        if (window.autosaveDebounceTimeout) {
          clearTimeout(window.autosaveDebounceTimeout);
        }

        window.autosaveDebounceTimeout = window.setTimeout(() => {
          store.dispatch({
            type: 'editor/saveContent',
            payload: { content: state.editor.content }
          } as Action);
        }, autosaveInterval * 60 * 1000);
      }
    }

    // Handle save completion
    if (editorAction.type === 'editor/saveComplete') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Changes saved'
        }
      } as Action);
    }

    // Handle save errors
    if (editorAction.type === 'editor/saveError') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'error',
          message: editorAction.payload?.error || 'Unknown error'
        }
      } as Action);
    }

    // Handle undo/redo
    if (editorAction.type === 'editor/undo' || editorAction.type === 'editor/redo') {
      const state = store.getState();
      const { past = [], future = [] } = state.editor.history ?? {};

      if (editorAction.type === 'editor/undo' && past.length === 0) {
        return next(editorAction); // Nothing to undo
      }

      if (editorAction.type === 'editor/redo' && future.length === 0) {
        return next(editorAction); // Nothing to redo
      }
    }

    return next(editorAction);
  };
