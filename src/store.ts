import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import analysisReducer from './features/analysisSlice';
import visualizationReducer from './features/visualizationSlice';
import logger from 'redux-logger';

const middleware = (getDefaultMiddleware: any) => {
  const middleware = getDefaultMiddleware({
    serializableCheck: {
      // Ignore these action types
      ignoredActions: [
        'analysis/runAnalysis/fulfilled',
        'analysis/runAnalysis/rejected',
        'visualization/create/fulfilled',
        'visualization/create/rejected',
      ],
      // Ignore these field paths in all actions
      ignoredActionPaths: ['payload.data', 'error'],
      // Ignore these paths in the state
      ignoredPaths: [
        'analysis.analysisResults',
        'visualization.visualizations',
      ],
    },
    thunk: {
      extraArgument: {
        // Add any extra arguments here
      },
    },
  });

  if (process.env.NODE_ENV === 'development') {
    middleware.push(logger);
  }

  return middleware;
};

export const store = configureStore({
  reducer: {
    analysis: analysisReducer,
    visualization: visualizationReducer,
  },
  middleware,
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector; 