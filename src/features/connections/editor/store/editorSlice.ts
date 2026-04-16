import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface EditorState {
  content: string;
  selection: [number, number];
  history: {
    past: string[];
    present: string;
    future: string[];
  };
  metadata: {
    lastSaved: string | null;
    wordCount: number;
    characterCount: number;
  };
}

const initialState: EditorState = {
  content: '',
  selection: [0, 0],
  history: {
    past: [],
    present: '',
    future: [],
  },
  metadata: {
    lastSaved: null,
    wordCount: 0,
    characterCount: 0,
  },
};

export const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    updateContent: (state, action: PayloadAction<string>) => {
      // Save current state to history
      state.history.past.push(state.history.present);
      state.history.present = action.payload;
      state.history.future = [];

      // Update content and metadata
      state.content = action.payload;
      state.metadata.wordCount = action.payload.trim().split(/\s+/).length;
      state.metadata.characterCount = action.payload.length;
    },
    updateSelection: (state, action: PayloadAction<[number, number]>) => {
      state.selection = action.payload;
    },
    undo: (state) => {
      if (state.history.past.length === 0) {return;}

      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);

      state.history.future.unshift(state.history.present);
      state.history.present = previous;
      state.history.past = newPast;
      state.content = previous;
    },
    redo: (state) => {
      if (state.history.future.length === 0) {return;}

      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);

      state.history.past.push(state.history.present);
      state.history.present = next;
      state.history.future = newFuture;
      state.content = next;
    },
    saveState: (state) => {
      state.metadata.lastSaved = new Date().toISOString();
    },
  },
});

export const { updateContent, updateSelection, undo, redo, saveState } = editorSlice.actions;
export default editorSlice.reducer;
