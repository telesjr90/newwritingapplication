import { Action } from '@reduxjs/toolkit';
import { PlotPoint } from '@/store/redux/slices/plot/types';
import { PlotAction } from '@/store/redux/types';
import { AppMiddleware } from '@/store/redux/middleware/types';

export const plotMiddleware: AppMiddleware =
  store => next => (action: Action) => {
    // Check if this is a plot action
    if (!action.type?.startsWith('plot/')) {
      return next(action);
    }

    const plotAction = action as PlotAction;

    // Log plot actions
    console.log('Plot action:', plotAction);

    // Handle plot point creation
    if (plotAction.type === 'plot/addPlotPoint') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Plot point added'
        }
      } as Action);
    }

    // Handle plot point updates
    if (plotAction.type === 'plot/updatePlotPoint') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Plot point updated'
        }
      } as Action);
    }

    // Handle plot point deletion
    if (plotAction.type === 'plot/deletePlotPoint') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Plot point deleted'
        }
      } as Action);
    }

    // Handle plot arc updates
    if (plotAction.type === 'plot/updatePlotArc' && plotAction.payload?.arcId) {
      const state = store.getState();
      const { plotPoints } = state.plot;

      // Validate plot arc consistency
      const hasInvalidPoints = plotPoints.some((point: PlotPoint) =>
        !point.arcId || point.arcId !== plotAction.payload?.arcId
      );

      if (hasInvalidPoints) {
        store.dispatch({
          type: 'ui/showNotification',
          payload: {
            type: 'warning',
            message: 'Some plot points may be disconnected from the arc'
          }
        } as Action);
      }
    }

    return next(plotAction);
  };
