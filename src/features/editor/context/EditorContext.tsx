import React, { createContext, useContext, useState } from 'react';
import { defaultConfig } from '../config/editorConfig';
import { EditorConfig, EditorState } from '../types';

interface EditorContextType {
  state: EditorState;
  config: EditorConfig;
  updateState: (newState: Partial<EditorState>) => void;
  updateConfig: (newConfig: Partial<EditorConfig>) => void;
  undo: () => void;
  redo: () => void;
  history: {
    canUndo: boolean;
    canRedo: boolean;
  };
}

const EditorContext = createContext<EditorContextType | null>(null);

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
};

interface EditorProviderProps {
  children: React.ReactNode;
  initialState?: Partial<EditorState>;
  initialConfig?: Partial<EditorConfig>;
}

export const EditorProvider: React.FC<EditorProviderProps> = ({
  children,
  initialState = {},
  initialConfig = {},
}) => {
  const [state, setState] = useState<EditorState>({
    content: '',
    ...initialState,
  });

  const [config, setConfig] = useState<EditorConfig>({
    ...defaultConfig,
    ...initialConfig,
  });

  const [history, setHistory] = useState<{
    past: EditorState[];
    future: EditorState[];
  }>({
    past: [],
    future: [],
  });

  const updateState = (newState: Partial<EditorState>) => {
    setState(prev => {
      const updated = { ...prev, ...newState };
      setHistory(h => ({
        past: [...h.past, prev],
        future: [],
      }));
      return updated;
    });
  };

  const updateConfig = (newConfig: Partial<EditorConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  const undo = () => {
    if (history.past.length === 0) {
      return;
    }

    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);

    setHistory({
      past: newPast,
      future: [state, ...history.future],
    });

    setState(previous);
  };

  const redo = () => {
    if (history.future.length === 0) {
      return;
    }

    const next = history.future[0];
    const newFuture = history.future.slice(1);

    setHistory({
      past: [...history.past, state],
      future: newFuture,
    });

    setState(next);
  };

  const value = {
    state,
    config,
    updateState,
    updateConfig,
    undo,
    redo,
    history: {
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
    },
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};
