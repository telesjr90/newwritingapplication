import type { RootState } from '@/store/types';
import { createSelector } from '@reduxjs/toolkit';
import { selector } from 'recoil';
import type { EditorConfig, EditorState } from '../types';
import { editorState } from './atoms';

export const selectEditorState = (state: RootState): EditorState => state.editor ?? {};

export const selectEditorContent = createSelector(
  selectEditorState,
  (editor: EditorState) => editor?.content ?? null
);

export const selectEditorSelection = createSelector(
  selectEditorState,
  (editor: EditorState) => editor?.selection ?? null
);

export const selectIsLoading = createSelector(
  selectEditorState,
  (editor: EditorState) => editor?.isLoading ?? false
);

export const selectCollaborators = createSelector(
  selectEditorState,
  (editor: EditorState) => editor?.collaborators ?? []
);

export const selectIsSaved = createSelector(
  selectEditorState,
  (editor: EditorState) => editor?.isSaved ?? true
);

export const selectLastSaved = createSelector(
  selectEditorState,
  (editor: EditorState) => editor?.lastSaved ?? null
);

export const selectCanUndo = createSelector(
  selectEditorState,
  (editor: EditorState) => (editor?.history?.length ?? 0) > 1
);

export const selectCanRedo = createSelector(
  selectEditorState,
  (_editor: EditorState) => false // Implement when redo functionality is added
);

export const editorConfigSelector = selector<EditorConfig>({
  key: 'editorConfigSelector',
  get: ({ get }) => {
    const state = get(editorState) ?? {};
    return {
      options: {
        fontSize: state.fontSize ?? 14,
        theme: state.theme ?? 'vs-dark',
        wordWrap: state.wordWrap ? 'on' : 'off',
        minimap: { enabled: state.minimapEnabled ?? true },
        lineNumbers: state.lineNumbers ? 'on' : 'off',
        readOnly: state.readOnly ?? false,
      },
    };
  },
});
