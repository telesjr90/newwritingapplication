import { configureStore } from '@reduxjs/toolkit';
import analysisReducer from '../features/analysis/store/analysisSlice';
import charactersReducer from '../features/characters/store/charactersSlice';
import editorReducer from '../features/editor/store/editorSlice';
import projectReducer from '../features/project/store/projectSlice';

export const store = configureStore({
  reducer: {
    project: projectReducer,
    editor: editorReducer,
    analysis: analysisReducer,
    characters: charactersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
