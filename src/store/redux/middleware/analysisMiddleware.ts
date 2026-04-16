import { Action } from '@reduxjs/toolkit';
import { AnalysisAction } from '@/store/redux/types';
import { AppMiddleware } from '@/store/redux/middleware/types';

export const analysisMiddleware: AppMiddleware =
  store => next => action => {
    // Check if this is an analysis action
    if (!action.type?.startsWith('analysis/')) {
      return next(action);
    }

    const analysisAction = action as AnalysisAction;

    // Log analysis actions
    console.log('Analysis action:', analysisAction);

    // Handle analysis queue
    if (analysisAction.type === 'analysis/queueAnalysis') {
      // Implement debouncing for analysis requests
      const state = store.getState();
      const currentContent = state.editor.content;

      // Debounce analysis requests
      if (window.analysisDebounceTimeout) {
        clearTimeout(window.analysisDebounceTimeout);
      }

      window.analysisDebounceTimeout = window.setTimeout(() => {
        store.dispatch({
          type: 'analysis/startAnalysis',
          payload: { content: currentContent }
        } as Action);
      }, 1000);

      return next(analysisAction);
    }

    // Handle analysis completion
    if (analysisAction.type === 'analysis/analysisComplete') {
      // Update UI state
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Analysis complete'
        }
      } as Action);
    }

    // Handle analysis errors
    if (analysisAction.type === 'analysis/analysisError') {
      // Update UI state
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'error',
          message: analysisAction.payload?.error || 'Unknown error'
        }
      } as Action);
    }

    return next(analysisAction);
  };
