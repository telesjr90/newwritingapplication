import { createReducer } from '@reduxjs/toolkit';
import { HighlightInfo, WritingMetrics } from '@/store/writing/types/writing';
import {
  setContent,
  setMetrics,
  setSuggestions,
  setSelectedHighlights,
  selectMetric,
} from '@/store/writing/actions';

export interface WritingState {
  content: string;
  metrics: WritingMetrics;
  suggestions: string[];
  selectedHighlights: HighlightInfo[];
  selectedMetric: keyof WritingMetrics | null;
}

const initialState: WritingState = {
  content: '',
  metrics: {
    readabilityScore: 0,
    wordCount: 0,
    sentenceCount: 0,
    averageWordsPerSentence: 0,
    suggestions: [],
    criteria: {
      sentenceComplexity: 0,
      wordVariety: 0,
      styleConsistency: 0,
      grammarAccuracy: 100,
    },
  },
  suggestions: [],
  selectedHighlights: [],
  selectedMetric: null,
};

export const writingReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setContent, (state, action) => {
      state.content = action.payload;
    })
    .addCase(setMetrics, (state, action) => {
      state.metrics = action.payload;
    })
    .addCase(setSuggestions, (state, action) => {
      state.suggestions = action.payload;
    })
    .addCase(setSelectedHighlights, (state, action) => {
      state.selectedHighlights = action.payload;
    })
    .addCase(selectMetric, (state, action) => {
      state.selectedMetric = action.payload;
    });
}); 
