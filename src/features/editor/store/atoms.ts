import { atom } from 'recoil';
import type { EditorState } from '../types';

const initialState: EditorState = {
  fontSize: 14,
  theme: 'vs-light',
  wordWrap: true,
  minimapEnabled: true,
  lineNumbers: true,
  readOnly: false,
  content: '',
  selection: null,
  isLoading: false,
  isSaved: true,
  lastSaved: null,
  collaborators: [],
  history: [],
};

export const editorState = atom<EditorState>({
  key: 'editorState',
  default: initialState,
});
