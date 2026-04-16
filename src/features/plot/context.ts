'use strict';
import type { PlotPoint } from '@/types';
import React, { createContext, useContext, useReducer } from 'react';

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
}

interface PlotState {
  plotPoints: PlotPoint[];
  connections: Connection[];
  selectedPoint: PlotPoint | null;
  loading: boolean;
  error: string | null;
}

type PlotAction =
  | { type: 'SET_PLOT_POINTS'; payload: PlotPoint[] }
  | { type: 'ADD_PLOT_POINT'; payload: PlotPoint }
  | { type: 'UPDATE_PLOT_POINT'; payload: PlotPoint }
  | { type: 'DELETE_PLOT_POINT'; payload: string }
  | { type: 'SELECT_PLOT_POINT'; payload: PlotPoint | null }
  | { type: 'ADD_CONNECTION'; payload: Connection }
  | { type: 'REMOVE_CONNECTION'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: PlotState = {
  plotPoints: [],
  connections: [],
  selectedPoint: null,
  loading: false,
  error: null,
};

function plotReducer(state: PlotState, action: PlotAction): PlotState {
  switch (action.type) {
    case 'SET_PLOT_POINTS':
      return { ...state, plotPoints: action.payload };
    case 'ADD_PLOT_POINT':
      return { ...state, plotPoints: [...state.plotPoints, action.payload] };
    case 'UPDATE_PLOT_POINT':
      return {
        ...state,
        plotPoints: state.plotPoints.map(point =>
          point.id === action.payload.id ? action.payload : point
        ),
      };
    case 'DELETE_PLOT_POINT':
      return {
        ...state,
        plotPoints: state.plotPoints.filter(point => point.id !== action.payload),
      };
    case 'SELECT_PLOT_POINT':
      return { ...state, selectedPoint: action.payload };
    case 'ADD_CONNECTION':
      return { ...state, connections: [...state.connections, action.payload] };
    case 'REMOVE_CONNECTION':
      return {
        ...state,
        connections: state.connections.filter(conn => conn.id !== action.payload),
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

type PlotContextType = {
  state: PlotState;
  dispatch: React.Dispatch<PlotAction>;
};

const PlotContext = createContext<PlotContextType | null>(null);

export const usePlotContext = (): PlotContextType => {
  const context = useContext(PlotContext);
  if (!context) {
    throw new Error('usePlotContext must be used within a PlotProvider');
  }
  return context;
};

interface PlotProviderProps {
  children: React.ReactNode;
}

export const PlotProvider = ({ children }: PlotProviderProps): JSX.Element => {
  const [state, dispatch] = useReducer(plotReducer, initialState);
  return React.createElement(PlotContext.Provider, { value: { state, dispatch } }, children);
};
