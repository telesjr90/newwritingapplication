import { configureStore, GetDefaultMiddleware, Middleware } from '@reduxjs/toolkit';
import { createLogger } from 'redux-logger';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// Import reducers
import analysisReducer from '@/store/redux/slices/analysis/analysisSlice';
import characterReducer from '@/store/redux/slices/characters/characterSlice';
import editorReducer from '@/store/redux/slices/editor/editorSlice';
import plotReducer from '@/store/redux/slices/plot/plotSlice';

// Import middleware
import { analysisMiddleware } from '@/store/redux/middleware/analysisMiddleware';
import { charactersMiddleware } from '@/store/redux/middleware/charactersMiddleware';
import { editorMiddleware } from '@/store/redux/middleware/editorMiddleware';
import { plotMiddleware } from '@/store/redux/middleware/plotMiddleware';

// Define store types
export interface StoreState {
  editor: ReturnType<typeof editorReducer>;
  analysis: ReturnType<typeof analysisReducer>;
  characters: ReturnType<typeof characterReducer>;
  plot: ReturnType<typeof plotReducer>;
}

// Persistence configuration
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['editor', 'characters', 'plot'], // Persist editor, character, and plot state
};

// Create persisted reducers
const persistedEditorReducer = persistReducer(persistConfig, editorReducer);
const persistedCharacterReducer = persistReducer(persistConfig, characterReducer);
const persistedPlotReducer = persistReducer(persistConfig, plotReducer);

// Create logger middleware
const logger = createLogger({
  collapsed: true,
  diff: true,
});

// Configure store with middleware
const storeConfig = {
  reducer: {
    editor: persistedEditorReducer,
    analysis: analysisReducer, // Analysis results don't need to be persisted
    characters: persistedCharacterReducer,
    plot: persistedPlotReducer,
  },
  middleware: (getDefaultMiddleware: GetDefaultMiddleware) => {
    const middleware = getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    });

    return middleware
      .concat(logger as Middleware)
      .concat(analysisMiddleware)
      .concat(editorMiddleware)
      .concat(plotMiddleware)
      .concat(charactersMiddleware);
  },
  devTools: process.env.NODE_ENV !== 'production',
};

// Create store
export const store = configureStore(storeConfig);

// Create persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
