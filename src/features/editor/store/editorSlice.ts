import type { EditorState } from '@/features/editor/types';
import type { RootState } from '@/store/types';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { editor } from 'monaco-editor';

const initialState: EditorState = {
  content: '',
  isDirty: false,
  isSaving: false,
  isLoading: false,
  lastSaved: null,
  selection: [0, 0],
  language: 'markdown',
  path: null,
  monaco: null,
  collaborators: [],
  history: [],
  canUndo: false,
  canRedo: false,
};

export const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setContent: (state, action: PayloadAction<string>) => {
      state.content = action.payload;
      state.isDirty = true;
      state.history.push(state.content);
      state.canUndo = state.history.length > 1;
    },
    saveContent: state => {
      state.isDirty = false;
      state.lastSaved = new Date().toISOString();
    },
    setSelection: (state, action: PayloadAction<[number, number]>) => {
      state.selection = action.payload;
    },
    setMonacoInstance: (state, action: PayloadAction<editor.IStandaloneCodeEditor>) => {
      state.monaco = action.payload;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.isSaving = action.payload;
      if (!action.payload) {
        state.lastSaved = new Date().toISOString();
        state.isDirty = false;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setLastSaved: (state, action: PayloadAction<string>) => {
      state.lastSaved = action.payload;
      state.isDirty = false;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
    setPath: (state, action: PayloadAction<string | null>) => {
      state.path = action.payload;
    },
    updateCollaborators: (state, action: PayloadAction<string[]>) => {
      state.collaborators = action.payload;
    },
    undo: state => {
      if (state.canUndo) {
        state.history.pop();
        state.content = state.history[state.history.length - 1];
        state.canUndo = state.history.length > 1;
        state.isDirty = true;
      }
    },
    redo: state => {
      // Implement redo logic
    },
    resetEditor: state => {
      return initialState;
    },
  },
});

// Export actions
export const {
  setContent,
  saveContent,
  setSelection,
  setMonacoInstance,
  setSaving,
  setLoading,
  setLastSaved,
  setLanguage,
  setPath,
  updateCollaborators,
  undo,
  redo,
  resetEditor,
} = editorSlice.actions;

// Export reducer
export default editorSlice.reducer;

// Selectors
export const selectContent = (state: RootState) => state.editor.content;
export const selectIsDirty = (state: RootState) => state.editor.isDirty;
export const selectIsSaving = (state: RootState) => state.editor.isSaving;
export const selectIsLoading = (state: RootState) => state.editor.isLoading;
export const selectLastSaved = (state: RootState) => state.editor.lastSaved;
export const selectLanguage = (state: RootState) => state.editor.language;
export const selectPath = (state: RootState) => state.editor.path;
export const selectCollaborators = (state: RootState) => state.editor.collaborators;
export const selectCanUndo = (state: RootState) => state.editor.canUndo;
export const selectCanRedo = (state: RootState) => state.editor.canRedo;
