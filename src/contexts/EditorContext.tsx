import { createContext, useCallback, useContext, useReducer } from 'react';
import {
    EditorConfig,
    EditorContextValue,
    EditorProviderProps,
    EditorState,
} from '../types/editor';

const defaultConfig: EditorConfig = {
  theme: 'light',
  fontSize: 14,
  fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, source-code-pro, monospace',
  lineHeight: 1.5,
  showLineNumbers: true,
  wordWrap: 'on',
  minimap: {
    enabled: true,
    maxColumn: 120,
    scale: 1,
  },
  autoSave: {
    enabled: true,
    delay: 1000,
  },
};

const defaultState: EditorState = {
  content: '',
  selection: {
    startLine: 1,
    startColumn: 1,
    endLine: 1,
    endColumn: 1,
  },
  scrollPosition: {
    scrollTop: 0,
    scrollLeft: 0,
  },
  history: {
    canUndo: false,
    canRedo: false,
  },
};

type EditorAction =
  | { type: 'UPDATE_CONTENT'; payload: string }
  | { type: 'UPDATE_SELECTION'; payload: EditorState['selection'] }
  | { type: 'UPDATE_SCROLL_POSITION'; payload: EditorState['scrollPosition'] }
  | { type: 'UPDATE_CONFIG'; payload: Partial<EditorConfig> }
  | { type: 'UNDO' }
  | { type: 'REDO' };

function editorReducer(
  state: { editorState: EditorState; config: EditorConfig },
  action: EditorAction
): { editorState: EditorState; config: EditorConfig } {
  switch (action.type) {
    case 'UPDATE_CONTENT':
      return {
        ...state,
        editorState: {
          ...state.editorState,
          content: action.payload,
          history: {
            ...state.editorState.history,
            canUndo: true,
          },
        },
      };

    case 'UPDATE_SELECTION':
      return {
        ...state,
        editorState: {
          ...state.editorState,
          selection: action.payload,
        },
      };

    case 'UPDATE_SCROLL_POSITION':
      return {
        ...state,
        editorState: {
          ...state.editorState,
          scrollPosition: action.payload,
        },
      };

    case 'UPDATE_CONFIG':
      return {
        ...state,
        config: {
          ...state.config,
          ...action.payload,
        },
      };

    case 'UNDO':
      // Implement undo logic
      return state;

    case 'REDO':
      // Implement redo logic
      return state;

    default:
      return state;
  }
}

const EditorContext = createContext<EditorContextValue | null>(null);

export function EditorProvider({
  children,
  initialState,
  initialConfig,
}: EditorProviderProps) {
  const [{ editorState, config }, dispatch] = useReducer(editorReducer, {
    editorState: { ...defaultState, ...initialState },
    config: { ...defaultConfig, ...initialConfig },
  });

  const updateContent = useCallback((content: string) => {
    dispatch({ type: 'UPDATE_CONTENT', payload: content });
  }, []);

  const updateSelection = useCallback((selection: EditorState['selection']) => {
    dispatch({ type: 'UPDATE_SELECTION', payload: selection });
  }, []);

  const updateScrollPosition = useCallback(
    (scrollPosition: EditorState['scrollPosition']) => {
      dispatch({ type: 'UPDATE_SCROLL_POSITION', payload: scrollPosition });
    },
    []
  );

  const updateConfig = useCallback((config: Partial<EditorConfig>) => {
    dispatch({ type: 'UPDATE_CONFIG', payload: config });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: 'REDO' });
  }, []);

  const value: EditorContextValue = {
    state: editorState,
    config,
    updateContent,
    updateSelection,
    updateScrollPosition,
    updateConfig,
    undo,
    redo,
  };

  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}

export function useEditor(): EditorContextValue {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
}
