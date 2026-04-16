import { configureStore } from '@reduxjs/toolkit';
import analysisReducer from '@/store/redux/slices/analysis/analysisSlice';
import characterReducer from '@/store/redux/slices/characters/characterSlice';
import editorReducer from '@/store/redux/slices/editor/editorSlice';
import plotReducer from '@/store/redux/slices/plot/plotSlice';

export function createTestStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      editor: editorReducer,
      analysis: analysisReducer,
      characters: characterReducer,
      plot: plotReducer,
    },
    preloadedState,
  });
}
