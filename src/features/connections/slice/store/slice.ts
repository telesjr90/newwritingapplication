import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WritingState, WritingMetrics, Suggestion } from '@/store/writing/types/writing';

const initialMetrics: WritingMetrics = {
  readabilityScore: 0,
  wordCount: 0,
  sentenceCount: 0,
  averageWordsPerSentence: 0,
  readingTime: 0,
  criteria: {
    sentenceComplexity: 0,
    wordVariety: 0,
    styleConsistency: 0,
    grammarAccuracy: 100,
  },
};

const initialState: WritingState = {
  content: '',
  metrics: initialMetrics,
  suggestions: [],
  selectedHighlights: [],
  isAnalyzing: false,
  error: undefined,
};

const writingSlice = createSlice({
  name: 'writing',
  initialState,
  reducers: {
    setContent: (state, action: PayloadAction<string>) => {
      state.content = action.payload;
    },
    setMetrics: (state, action: PayloadAction<WritingMetrics>) => {
      state.metrics = action.payload;
    },
    setSuggestions: (state, action: PayloadAction<Suggestion[]>) => {
      state.suggestions = action.payload;
    },
    setSelectedHighlights: (state, action: PayloadAction<string[]>) => {
      state.selectedHighlights = action.payload;
    },
    setIsAnalyzing: (state, action: PayloadAction<boolean>) => {
      state.isAnalyzing = action.payload;
    },
    setError: (state, action: PayloadAction<string | undefined>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setContent,
  setMetrics,
  setSuggestions,
  setSelectedHighlights,
  setIsAnalyzing,
  setError,
} = writingSlice.actions;

export const writingReducer = writingSlice.reducer; 
