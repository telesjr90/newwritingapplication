import { selector } from 'recoil';
import { editorHistoryState, editorSelectionState, editorUIState } from '@/store/recoil/atoms/editor';
import { themeState } from '@/store/recoil/atoms/ui';

export const editorConfigSelector = selector({
  key: 'editorConfigSelector',
  get: ({ get }) => {
    const uiState = get(editorUIState);
    const theme = get(themeState);

    return {
      ...uiState,
      theme,
      options: {
        fontSize: uiState.fontSize,
        lineNumbers: uiState.lineNumbers ? 'on' : 'off',
        wordWrap: uiState.wordWrap,
        minimap: {
          enabled: uiState.minimap.enabled,
          maxColumn: uiState.minimap.maxColumn,
        },
      },
    };
  },
});

export const editorStatusSelector = selector({
  key: 'editorStatusSelector',
  get: ({ get }) => {
    const selection = get(editorSelectionState);
    const history = get(editorHistoryState);
    const ui = get(editorUIState);

    return {
      hasSelection: selection !== null,
      selectionDetails: selection,
      canUndo: history.canUndo,
      canRedo: history.canRedo,
      isFullscreen: ui.isFullscreen,
      activePanels: ui.activePanels,
    };
  },
});
