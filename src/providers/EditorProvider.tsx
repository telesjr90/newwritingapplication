import * as monaco from 'monaco-editor';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from 'react';
import { monacoEditorService } from '../services/editor/monaco';
import { useProject } from './ProjectProvider';
import type { EditorContextActions, EditorContextState } from './types';

type EditorAction =
  | { type: 'SET_MODEL'; payload: monaco.editor.ITextModel | null }
  | { type: 'SET_VIEW_STATE'; payload: monaco.editor.ICodeEditorViewState | null }
  | { type: 'SET_OPTIONS'; payload: monaco.editor.IEditorOptions }
  | { type: 'SET_READY'; payload: boolean }
  | { type: 'SET_ERROR'; payload: Error | null }
  | { type: 'SET_DIRTY'; payload: boolean }
  | { type: 'SET_AUTO_SAVING'; payload: boolean }
  | { type: 'SET_LAST_SAVED_CONTENT'; payload: string | null }
  | { type: 'PUSH_UNDO'; payload: string }
  | { type: 'PUSH_REDO'; payload: string }
  | { type: 'CLEAR_REDO' }
  | { type: 'CLEAR_HISTORY' };

const initialState: EditorContextState = {
  model: null,
  viewState: null,
  options: {},
  isReady: false,
  error: null,
  isDirty: false,
  isAutoSaving: false,
  lastSavedContent: null,
  undoStack: [],
  redoStack: [],
};

const EditorContext = createContext<(EditorContextState & EditorContextActions) | null>(null);

function editorReducer(state: EditorContextState, action: EditorAction): EditorContextState {
  switch (action.type) {
    case 'SET_MODEL':
      return { ...state, model: action.payload };
    case 'SET_VIEW_STATE':
      return { ...state, viewState: action.payload };
    case 'SET_OPTIONS':
      return { ...state, options: { ...state.options, ...action.payload } };
    case 'SET_READY':
      return { ...state, isReady: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_DIRTY':
      return { ...state, isDirty: action.payload };
    case 'SET_AUTO_SAVING':
      return { ...state, isAutoSaving: action.payload };
    case 'SET_LAST_SAVED_CONTENT':
      return { ...state, lastSavedContent: action.payload };
    case 'PUSH_UNDO':
      return {
        ...state,
        undoStack: [...state.undoStack, action.payload],
        isDirty: true,
      };
    case 'PUSH_REDO':
      return {
        ...state,
        redoStack: [...state.redoStack, action.payload],
      };
    case 'CLEAR_REDO':
      return { ...state, redoStack: [] };
    case 'CLEAR_HISTORY':
      return { ...state, undoStack: [], redoStack: [] };
    default:
      return state;
  }
}

const AUTO_SAVE_DELAY = 1000; // 1 second delay for auto-save

export function EditorProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(editorReducer, initialState);
  const { currentProject, updateProject } = useProject();
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor>();
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();

  // Initialize editor service
  useEffect(() => {
    const init = async () => {
      try {
        const editorService = monacoEditorService.getInstance();
        await editorService.initialize();
        dispatch({ type: 'SET_READY', payload: true });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error as Error });
      }
    };

    void init();

    return () => {
      if (editorRef.current) {
        editorRef.current.dispose();
      }
    };
  }, []);

  // Update editor content when current project changes
  useEffect(() => {
    if (state.isReady && currentProject) {
      const model = monaco.editor.createModel(
        currentProject.content,
        currentProject.settings.language
      );
      dispatch({ type: 'SET_MODEL', payload: model });
      dispatch({ type: 'SET_LAST_SAVED_CONTENT', payload: currentProject.content });
      dispatch({ type: 'CLEAR_HISTORY' });

      if (editorRef.current) {
        editorRef.current.setModel(model);
      }
    }
  }, [state.isReady, currentProject]);

  // Setup auto-save
  useEffect(() => {
    if (state.isDirty && !state.isAutoSaving && currentProject) {
      dispatch({ type: 'SET_AUTO_SAVING', payload: true });

      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }

      autoSaveTimeoutRef.current = setTimeout(async () => {
        try {
          if (state.model) {
            const content = state.model.getValue();
            await updateProject(currentProject.id, { content });
            dispatch({ type: 'SET_LAST_SAVED_CONTENT', payload: content });
            dispatch({ type: 'SET_DIRTY', payload: false });
          }
        } catch (error) {
          dispatch({ type: 'SET_ERROR', payload: error as Error });
        } finally {
          dispatch({ type: 'SET_AUTO_SAVING', payload: false });
        }
      }, AUTO_SAVE_DELAY);
    }
  }, [state.isDirty, state.isAutoSaving, currentProject, updateProject]);

  const initializeEditor = useCallback(
    async (element: HTMLElement, options?: monaco.editor.IStandaloneEditorConstructionOptions) => {
      if (!state.isReady) {
        throw new Error('Editor service not initialized');
      }

      const editorService = monacoEditorService.getInstance();
      const editor = editorService.createEditor(element, {
        ...options,
        model: state.model || undefined,
      });

      editorRef.current = editor;

      // Setup change tracking
      editor.onDidChangeModelContent(() => {
        if (state.model) {
          const content = state.model.getValue();
          dispatch({ type: 'PUSH_UNDO', payload: content });
          dispatch({ type: 'CLEAR_REDO' });
        }
      });

      // Save view state on change
      editor.onDidScrollChange(() => {
        dispatch({ type: 'SET_VIEW_STATE', payload: editor.saveViewState() });
      });
    },
    [state.isReady, state.model]
  );

  const updateContent = useCallback(
    (content: string) => {
      if (state.model) {
        const currentContent = state.model.getValue();
        dispatch({ type: 'PUSH_UNDO', payload: currentContent });
        state.model.setValue(content);
      }
    },
    [state.model]
  );

  const setOptions = useCallback((options: Partial<monaco.editor.IEditorOptions>) => {
    if (editorRef.current) {
      editorRef.current.updateOptions(options);
      dispatch({ type: 'SET_OPTIONS', payload: options });
    }
  }, []);

  const undo = useCallback(() => {
    if (state.undoStack.length > 0) {
      const currentContent = state.model?.getValue();
      if (currentContent) {
        dispatch({ type: 'PUSH_REDO', payload: currentContent });
      }

      const previousContent = state.undoStack[state.undoStack.length - 1];
      if (state.model) {
        state.model.setValue(previousContent);
      }

      const newUndoStack = [...state.undoStack];
      newUndoStack.pop();
      dispatch({ type: 'SET_UNDO_STACK', payload: newUndoStack });
    }
  }, [state.model, state.undoStack]);

  const redo = useCallback(() => {
    if (state.redoStack.length > 0) {
      const currentContent = state.model?.getValue();
      if (currentContent) {
        dispatch({ type: 'PUSH_UNDO', payload: currentContent });
      }

      const nextContent = state.redoStack[state.redoStack.length - 1];
      if (state.model) {
        state.model.setValue(nextContent);
      }

      const newRedoStack = [...state.redoStack];
      newRedoStack.pop();
      dispatch({ type: 'SET_REDO_STACK', payload: newRedoStack });
    }
  }, [state.model, state.redoStack]);

  const saveContent = useCallback(async () => {
    if (!currentProject || !state.model) {
      return;
    }

    try {
      const content = state.model.getValue();
      await updateProject(currentProject.id, { content });
      dispatch({ type: 'SET_LAST_SAVED_CONTENT', payload: content });
      dispatch({ type: 'SET_DIRTY', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error as Error });
    }
  }, [currentProject, state.model, updateProject]);

  const dispose = useCallback(() => {
    if (editorRef.current) {
      editorRef.current.dispose();
    }
    if (state.model) {
      state.model.dispose();
    }
    dispatch({ type: 'SET_MODEL', payload: null });
    dispatch({ type: 'SET_VIEW_STATE', payload: null });
    dispatch({ type: 'CLEAR_HISTORY' });
  }, [state.model]);

  const clearHistory = useCallback(() => {
    dispatch({ type: 'CLEAR_HISTORY' });
  }, []);

  const formatDocument = useCallback(async () => {
    if (editorRef.current) {
      await editorRef.current.getAction('editor.action.formatDocument')?.run();
    }
  }, []);

  const getContent = useCallback(() => {
    return state.model?.getValue() || '';
  }, [state.model]);

  const value = {
    ...state,
    initializeEditor,
    updateContent,
    setOptions,
    undo,
    redo,
    saveContent,
    dispose,
    clearHistory,
    formatDocument,
    getContent,
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
}
