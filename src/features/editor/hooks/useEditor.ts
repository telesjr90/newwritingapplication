import {
  redo,
  saveContent,
  setContent,
  setLoading,
  setSelection,
  undo,
} from '@/features/editor/store/editorSlice';
import {
  selectCanRedo,
  selectCanUndo,
  selectCollaborators,
  selectEditorContent,
  selectEditorSelection,
  selectIsLoading,
  selectIsSaved,
  selectLastSaved,
} from '@/features/editor/store/selectors';
import type { EditorProps } from '@/features/editor/types/editorTypes';
import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

interface UseEditorReturn {
  content: string;
  selection: [number, number];
  isLoading: boolean;
  isSaved: boolean;
  lastSaved: Date | null;
  collaborators: string[];
  canUndo: boolean;
  canRedo: boolean;
  onContentChange: (newContent: string) => void;
  onSelectionChange: (newSelection: [number, number]) => void;
  onSave: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

const AUTOSAVE_INTERVAL = 5000; // 5 seconds

export const useEditor = (props: EditorProps): UseEditorReturn => {
  const dispatch = useDispatch();
  const content = useSelector(selectEditorContent);
  const selection = useSelector(selectEditorSelection);
  const isLoading = useSelector(selectIsLoading);
  const isSaved = useSelector(selectIsSaved);
  const lastSaved = useSelector(selectLastSaved);
  const collaborators = useSelector(selectCollaborators);
  const canUndo = useSelector(selectCanUndo);
  const canRedo = useSelector(selectCanRedo);
  const autosaveTimeout = useRef<NodeJS.Timeout | null>(null);

  // Initialize content from props if needed
  useEffect(() => {
    if (props.initialContent && content === '') {
      dispatch(setContent(props.initialContent));
    }
  }, [props.initialContent, content, dispatch]);

  const handleContentChange = useCallback(
    (newContent: string) => {
      dispatch(setContent(newContent));
      props.onChange?.(newContent);
    },
    [dispatch, props.onChange]
  );

  const handleSelectionChange = useCallback(
    (newSelection: [number, number]) => {
      dispatch(setSelection(newSelection));
    },
    [dispatch]
  );

  const handleSave = useCallback(() => {
    if (props.onSave) {
      dispatch(setLoading(true));
      try {
        props.onSave(content);
        dispatch(saveContent());
      } finally {
        dispatch(setLoading(false));
      }
    }
  }, [dispatch, content, props.onSave]);

  const triggerAutosave = useCallback(() => {
    if (props.onSave && content) {
      dispatch(setLoading(true));
      try {
        props.onSave(content);
        dispatch(saveContent());
      } finally {
        dispatch(setLoading(false));
      }
    }
  }, [content, props.onSave, dispatch]);

  useEffect(() => {
    if (autosaveTimeout.current) {
      clearTimeout(autosaveTimeout.current);
    }
    autosaveTimeout.current = setTimeout(triggerAutosave, AUTOSAVE_INTERVAL);
    return () => {
      if (autosaveTimeout.current) {
        clearTimeout(autosaveTimeout.current);
      }
    };
  }, [content, triggerAutosave]);

  const handleUndo = useCallback(() => {
    dispatch(undo());
  }, [dispatch]);

  const handleRedo = useCallback(() => {
    dispatch(redo());
  }, [dispatch]);

  return {
    content,
    selection,
    isLoading,
    isSaved,
    lastSaved,
    collaborators,
    canUndo,
    canRedo,
    onContentChange: handleContentChange,
    onSelectionChange: handleSelectionChange,
    onSave: handleSave,
    onUndo: handleUndo,
    onRedo: handleRedo,
  };
};
