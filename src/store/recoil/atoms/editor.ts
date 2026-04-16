import { atom } from 'recoil';

export interface EditorUIState {
  isFullscreen: boolean;
  fontSize: number;
  lineNumbers: boolean;
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  minimap: {
    enabled: boolean;
    maxColumn: number;
  };
  activePanels: {
    outline: boolean;
    timeline: boolean;
    analysis: boolean;
  };
}

export const editorUIState = atom<EditorUIState>({
  key: 'editorUIState',
  default: {
    isFullscreen: false,
    fontSize: 14,
    lineNumbers: true,
    wordWrap: 'on',
    minimap: {
      enabled: true,
      maxColumn: 120,
    },
    activePanels: {
      outline: true,
      timeline: false,
      analysis: false,
    },
  },
});

export const editorSelectionState = atom<{
  startLine: number;
  endLine: number;
  selectedText: string;
} | null>({
  key: 'editorSelectionState',
  default: null,
});

export const editorHistoryState = atom<{
  canUndo: boolean;
  canRedo: boolean;
}>({
  key: 'editorHistoryState',
  default: {
    canUndo: false,
    canRedo: false,
  },
});
