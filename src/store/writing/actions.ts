import { HighlightInfo, WritingMetrics } from '@/store/writing/types/writing';

// Action Types
export const SET_CONTENT = 'writing/SET_CONTENT' as const;
export const SET_METRICS = 'writing/SET_METRICS' as const;
export const SET_SUGGESTIONS = 'writing/SET_SUGGESTIONS' as const;
export const SET_SELECTED_HIGHLIGHTS = 'writing/SET_SELECTED_HIGHLIGHTS' as const;
export const SELECT_METRIC = 'writing/SELECT_METRIC' as const;

// Action Creators
export const setContent = (content: string) => ({
  type: SET_CONTENT,
  payload: content,
});

export const setMetrics = (metrics: WritingMetrics) => ({
  type: SET_METRICS,
  payload: metrics,
});

export const setSuggestions = (suggestions: string[]) => ({
  type: SET_SUGGESTIONS,
  payload: suggestions,
});

export const setSelectedHighlights = (highlights: HighlightInfo[]) => ({
  type: SET_SELECTED_HIGHLIGHTS,
  payload: highlights,
});

export const selectMetric = (metricType: keyof WritingMetrics) => ({
  type: SELECT_METRIC,
  payload: metricType,
});

// Action Types
export type WritingAction =
  | ReturnType<typeof setContent>
  | ReturnType<typeof setMetrics>
  | ReturnType<typeof setSuggestions>
  | ReturnType<typeof setSelectedHighlights>
  | ReturnType<typeof selectMetric>; 
