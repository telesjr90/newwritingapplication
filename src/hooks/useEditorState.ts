import { debounce } from 'lodash-es';
import * as monaco from 'monaco-editor';
import { useCallback, useEffect, useRef, useState } from 'react';

interface EditorState {
  content: string;
  cursor: monaco.Position;
  selection: monaco.Range | null;
  scrollPosition: {
    scrollTop: number;
    scrollLeft: number;
  };
  history: {
    undoStack: string[];
    redoStack: string[];
    lastSavedState: string | null;
  };
}

interface EditorStateOptions {
  storageKey: string;
  debounceMs?: number;
  maxHistorySize?: number;
}

const defaultOptions: EditorStateOptions = {
  storageKey: 'editor_state',
  debounceMs: 1000,
  maxHistorySize: 100,
};

export function useEditorState(
  editor: monaco.editor.IStandaloneCodeEditor | null,
  options: EditorStateOptions = defaultOptions
): {
  state: EditorState;
  saveState: () => Promise<void>;
  restoreState: () => Promise<void>;
  clearHistory: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isDirty: boolean;
} {
  const [state, setState] = useState<EditorState>({
    content: '',
    cursor: new monaco.Position(1, 1),
    selection: null,
    scrollPosition: { scrollTop: 0, scrollLeft: 0 },
    history: {
      undoStack: [],
      redoStack: [],
      lastSavedState: null,
    },
  });

  const disposablesRef = useRef<monaco.IDisposable[]>([]);
  const isRestoringRef = useRef(false);

  // Debounced save function
  const debouncedSave = useCallback(
    debounce(async (newState: EditorState) => {
      try {
        localStorage.setItem(options.storageKey, JSON.stringify(newState));
      } catch (error) {
        console.error('Failed to save editor state:', error);
      }
    }, options.debounceMs),
    [options.storageKey, options.debounceMs]
  );

  // Initialize editor state tracking
  useEffect(() => {
    if (!editor) {
      return;
    }

    const updateState = () => {
      if (isRestoringRef.current) {
        return;
      }

      const model = editor.getModel();
      if (!model) {
        return;
      }

      const content = model.getValue();
      const cursor = editor.getPosition() || new monaco.Position(1, 1);
      const selection = editor.getSelection() || null;
      const scrollPosition = editor.getScrollPosition();

      setState(prevState => {
        const newState = {
          ...prevState,
          content,
          cursor,
          selection,
          scrollPosition,
          history: {
            ...prevState.history,
            undoStack:
              content !== prevState.content
                ? [
                    ...prevState.history.undoStack.slice(-Math.max(0, options.maxHistorySize! - 1)),
                    prevState.content,
                  ]
                : prevState.history.undoStack,
            redoStack: content !== prevState.content ? [] : prevState.history.redoStack,
          },
        };

        void debouncedSave(newState);
        return newState;
      });
    };

    // Register event listeners
    disposablesRef.current = [
      editor.onDidChangeModelContent(updateState),
      editor.onDidChangeCursorPosition(updateState),
      editor.onDidChangeCursorSelection(updateState),
      editor.onDidScrollChange(updateState),
    ];

    // Initial state update
    updateState();

    return () => {
      disposablesRef.current.forEach(d => d.dispose());
      disposablesRef.current = [];
      debouncedSave.cancel();
    };
  }, [editor, options.maxHistorySize, debouncedSave]);

  // Save current state
  const saveState = useCallback(async () => {
    if (!editor) {
      return;
    }

    const model = editor.getModel();
    if (!model) {
      return;
    }

    const newState = {
      ...state,
      history: {
        ...state.history,
        lastSavedState: model.getValue(),
      },
    };

    setState(newState);
    try {
      localStorage.setItem(options.storageKey, JSON.stringify(newState));
    } catch (error) {
      console.error('Failed to save editor state:', error);
      throw error;
    }
  }, [editor, state, options.storageKey]);

  // Restore saved state
  const restoreState = useCallback(async () => {
    if (!editor) {
      return;
    }

    try {
      const savedState = localStorage.getItem(options.storageKey);
      if (!savedState) {
        return;
      }

      const parsedState = JSON.parse(savedState) as EditorState;
      isRestoringRef.current = true;

      // Restore content
      const model = editor.getModel();
      if (model) {
        model.setValue(parsedState.content);
      }

      // Restore cursor and selection
      if (parsedState.selection) {
        editor.setSelection(parsedState.selection);
      } else {
        editor.setPosition(parsedState.cursor);
      }

      // Restore scroll position
      editor.setScrollPosition(parsedState.scrollPosition);

      setState(parsedState);
    } catch (error) {
      console.error('Failed to restore editor state:', error);
      throw error;
    } finally {
      isRestoringRef.current = false;
    }
  }, [editor, options.storageKey]);

  // Clear history
  const clearHistory = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      history: {
        undoStack: [],
        redoStack: [],
        lastSavedState: prevState.content,
      },
    }));
  }, []);

  // Computed properties
  const canUndo = state.history.undoStack.length > 0;
  const canRedo = state.history.redoStack.length > 0;
  const isDirty = state.content !== state.history.lastSavedState;

  return {
    state,
    saveState,
    restoreState,
    clearHistory,
    canUndo,
    canRedo,
    isDirty,
  };
}

// Utility functions for selection management
export function getWordAtPosition(
  model: monaco.editor.ITextModel,
  position: monaco.Position
): string {
  const word = model.getWordAtPosition(position);
  return word?.word || '';
}

export function getLineContent(model: monaco.editor.ITextModel, lineNumber: number): string {
  return model.getLineContent(lineNumber);
}

export function getSelectedText(model: monaco.editor.ITextModel, selection: monaco.Range): string {
  return model.getValueInRange(selection);
}

export function createRange(
  startLineNumber: number,
  startColumn: number,
  endLineNumber: number,
  endColumn: number
): monaco.Range {
  return new monaco.Range(startLineNumber, startColumn, endLineNumber, endColumn);
}

export function createPosition(lineNumber: number, column: number): monaco.Position {
  return new monaco.Position(lineNumber, column);
}
