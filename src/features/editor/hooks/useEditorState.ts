import {
  redo,
  resetEditor,
  selectCanRedo,
  selectCanUndo,
  selectCollaborators,
  selectIsDirty,
  selectIsSaving,
  selectLanguage,
  selectLastSaved,
  selectPath,
  setLanguage,
  setLastSaved,
  setMonacoInstance,
  setPath,
  setSaving,
  setSelection,
  undo,
  updateCollaborators,
} from '@/features/editor/store/editorSlice';
import type { editor } from 'monaco-editor';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { EditorInstance, EditorState } from '../types';

export interface EditorState {
  // State
  content: string;
  isDirty: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  language: string;
  path: string | null;
  collaborators: string[];
  canUndo: boolean;
  canRedo: boolean;
  selection?: editor.ISelection;
  scrollPosition?: editor.IPosition;
  viewState?: editor.IViewState;

  // Actions
  updateContent: (newContent: string) => void;
  updateSelection: (selection: [number, number]) => void;
  updateMonacoInstance: (instance: editor.IStandaloneCodeEditor) => void;
  updateSaving: (saving: boolean) => void;
  updateLastSaved: (timestamp: string) => void;
  updateLanguage: (newLanguage: string) => void;
  updatePath: (newPath: string | null) => void;
  updateCollaboratorList: (newCollaborators: string[]) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleReset: () => void;
  handleSave: () => Promise<void>;
}

export const useEditorState = (
  initialContent: string = '',
  onChange?: (content: string) => void
) => {
  const dispatch = useDispatch();
  const [content, setContent] = useState(initialContent);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [editorInstance, setEditorInstance] = useState<EditorInstance | null>(null);

  useEffect(() => {
    if (editorInstance) {
      const disposable = editorInstance.editor.onDidChangeCursorPosition(e => {
        setCursorPosition({
          line: e.position.lineNumber,
          column: e.position.column,
        });
      });

      return () => {
        disposable.dispose();
      };
    }
  }, [editorInstance]);

  const handleContentChange = useCallback(
    (newContent: string) => {
      setContent(newContent);
      onChange?.(newContent);
    },
    [onChange]
  );

  const handleCursorChange = useCallback((e: editor.ICursorPositionChangedEvent) => {
    setCursorPosition({
      line: e.position.lineNumber,
      column: e.position.column,
    });
  }, []);

  const getState = useCallback((): EditorState => {
    if (!editorInstance) {
      return {
        content,
      };
    }

    return {
      content,
      selection: editorInstance.editor.getSelection() || undefined,
      scrollPosition: editorInstance.editor.getScrollPosition(),
      viewState: editorInstance.editor.saveViewState() || undefined,
    };
  }, [content, editorInstance]);

  const setState = useCallback(
    (state: EditorState) => {
      if (!editorInstance) {
        return;
      }

      if (state.content !== content) {
        handleContentChange(state.content);
      }

      if (state.selection) {
        editorInstance.editor.setSelection(state.selection);
      }

      if (state.scrollPosition) {
        editorInstance.editor.setScrollPosition(state.scrollPosition);
      }

      if (state.viewState) {
        editorInstance.editor.restoreViewState(state.viewState);
      }
    },
    [content, editorInstance, handleContentChange]
  );

  // Selectors
  const isDirty = useSelector(selectIsDirty);
  const isSaving = useSelector(selectIsSaving);
  const lastSaved = useSelector(selectLastSaved);
  const language = useSelector(selectLanguage);
  const path = useSelector(selectPath);
  const collaborators = useSelector(selectCollaborators);
  const canUndo = useSelector(selectCanUndo);
  const canRedo = useSelector(selectCanRedo);

  // Actions
  const updateContent = useCallback(
    (newContent: string) => dispatch(setContent(newContent)),
    [dispatch]
  );

  const updateSelection = useCallback(
    (selection: [number, number]) => dispatch(setSelection(selection)),
    [dispatch]
  );

  const updateMonacoInstance = useCallback(
    (instance: editor.IStandaloneCodeEditor) => dispatch(setMonacoInstance(instance)),
    [dispatch]
  );

  const updateSaving = useCallback((saving: boolean) => dispatch(setSaving(saving)), [dispatch]);

  const updateLastSaved = useCallback(
    (timestamp: string) => dispatch(setLastSaved(timestamp)),
    [dispatch]
  );

  const updateLanguage = useCallback(
    (newLanguage: string) => dispatch(setLanguage(newLanguage)),
    [dispatch]
  );

  const updatePath = useCallback(
    (newPath: string | null) => dispatch(setPath(newPath)),
    [dispatch]
  );

  const updateCollaboratorList = useCallback(
    (newCollaborators: string[]) => dispatch(updateCollaborators(newCollaborators)),
    [dispatch]
  );

  const handleUndo = useCallback(() => dispatch(undo()), [dispatch]);
  const handleRedo = useCallback(() => dispatch(redo()), [dispatch]);
  const handleReset = useCallback(() => dispatch(resetEditor()), [dispatch]);

  const handleSave = useCallback(async () => {
    dispatch(setSaving(true));
    try {
      // TODO: Implement actual save logic
      // For now, just update the last saved timestamp
      dispatch(setLastSaved(new Date().toISOString()));
    } finally {
      dispatch(setSaving(false));
    }
  }, [dispatch]);

  return {
    content,
    cursorPosition,
    editorInstance,
    handleContentChange,
    handleCursorChange,
    setEditorInstance,
    getState,
    setState,
    isDirty,
    isSaving,
    lastSaved,
    language,
    path,
    collaborators,
    canUndo,
    canRedo,
    updateContent,
    updateSelection,
    updateMonacoInstance,
    updateSaving,
    updateLastSaved,
    updateLanguage,
    updatePath,
    updateCollaboratorList,
    handleUndo,
    handleRedo,
    handleReset,
    handleSave,
  };
};
