import React, { createContext, useContext, useReducer } from 'react';
import { BaseEntity } from '@/features/analytics/contexts/types/common';
import {
  AnalyticsContextType,
  AnalyticsEvent,
  AnalyticsState,
  Metric,
} from '@/features/analytics/contexts/types';

const initialState: AnalyticsState = {
  metrics: [],
  events: [],
  selectedMetrics: [],
  timeRange: {
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
    end: new Date(),
  },
  filters: {},
};

type AnalyticsAction =
  | { type: 'TRACK_EVENT'; payload: AnalyticsEvent }
  | { type: 'ADD_METRIC'; payload: Metric }
  | { type: 'UPDATE_METRIC'; payload: { id: string; updates: Partial<Metric> } }
  | { type: 'DELETE_METRIC'; payload: string }
  | { type: 'SET_TIME_RANGE'; payload: { start: Date; end: Date } }
  | { type: 'SET_FILTERS'; payload: AnalyticsState['filters'] }
  | { type: 'SELECT_METRIC'; payload: string }
  | { type: 'DESELECT_METRIC'; payload: string };

function analyticsReducer(
  state: AnalyticsState,
  action: AnalyticsAction
): AnalyticsState {
  switch (action.type) {
    case 'TRACK_EVENT':
      return {
        ...state,
        events: [action.payload, ...state.events],
      };

    case 'ADD_METRIC':
      return {
        ...state,
        metrics: [...state.metrics, action.payload],
      };

    case 'UPDATE_METRIC':
      return {
        ...state,
        metrics: state.metrics.map(metric =>
          metric.id === action.payload.id
            ? { ...metric, ...action.payload.updates }
            : metric
        ),
      };

    case 'DELETE_METRIC':
      return {
        ...state,
        metrics: state.metrics.filter(metric => metric.id !== action.payload),
      };

    case 'SET_TIME_RANGE':
      return {
        ...state,
        timeRange: action.payload,
      };

    case 'SET_FILTERS':
      return {
        ...state,
        filters: action.payload,
      };

    case 'SELECT_METRIC':
      return {
        ...state,
        selectedMetrics: [...state.selectedMetrics, action.payload],
      };

    case 'DESELECT_METRIC':
      return {
        ...state,
        selectedMetrics: state.selectedMetrics.filter(
          id => id !== action.payload
        ),
      };

    default:
      return state;
  }
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(
  undefined
);

interface AnalyticsProviderProps {
  children: React.ReactNode;
}

export function AnalyticsProvider({ children }: AnalyticsProviderProps) {
  const [state, dispatch] = useReducer(analyticsReducer, initialState);

  const actions = {
    trackEvent: (event: AnalyticsEvent) => {
      dispatch({ type: 'TRACK_EVENT', payload: event });
    },

    addMetric: (metric: Omit<Metric, keyof BaseEntity>) => {
      const newMetric: Metric = {
        ...metric,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      dispatch({ type: 'ADD_METRIC', payload: newMetric });
    },

    updateMetric: (id: string, updates: Partial<Metric>) => {
      dispatch({ type: 'UPDATE_METRIC', payload: { id, updates } });
    },

    deleteMetric: (id: string) => {
      dispatch({ type: 'DELETE_METRIC', payload: id });
    },

    setTimeRange: (range: { start: Date; end: Date }) => {
      dispatch({ type: 'SET_TIME_RANGE', payload: range });
    },

    setFilters: (filters: AnalyticsState['filters']) => {
      dispatch({ type: 'SET_FILTERS', payload: filters });
    },

    selectMetric: (id: string) => {
      dispatch({ type: 'SELECT_METRIC', payload: id });
    },

    deselectMetric: (id: string) => {
      dispatch({ type: 'DESELECT_METRIC', payload: id });
    },
  };

  return (
    <AnalyticsContext.Provider value={{ state, actions }}>
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (context === undefined) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
}
