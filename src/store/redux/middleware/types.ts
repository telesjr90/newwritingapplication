import { Dispatch, Middleware } from '@reduxjs/toolkit';
import { RootState } from '@/store/redux/store';
import { AnalysisAction, CharacterAction, EditorAction, PlotAction } from '@/store/redux/types';

export type AppAction = AnalysisAction | CharacterAction | EditorAction | PlotAction;

export type AppMiddleware = Middleware<
  {}, // Extra argument type
  RootState, // State type
  Dispatch<AppAction> // Dispatch type with proper action type
>;

export interface MiddlewareConfig {
  store: {
    getState: () => RootState;
    dispatch: Dispatch<AppAction>;
  };
  next: (action: AppAction) => AppAction;
}
