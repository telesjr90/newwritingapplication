import { WritingState } from '@/store/writing/types/writing';

export const selectMode = (state: { writing: WritingState }) => state.writing.mode;

export const selectCurrentContent = (state: { writing: WritingState }) =>
  state.writing.document.current;

export const selectMetrics = (state: { writing: WritingState }) =>
  state.writing.analysis.metrics;

export const selectSuggestions = (state: { writing: WritingState }) =>
  state.writing.analysis.suggestions;

export const selectStatistics = (state: { writing: WritingState }) =>
  state.writing.analysis.statistics;

export const selectVersions = (state: { writing: WritingState }) =>
  state.writing.document.versions;

export const selectSelectedHighlight = (state: { writing: WritingState }) =>
  state.writing.ui.selectedHighlight;

export const selectActiveSuggestion = (state: { writing: WritingState }) =>
  state.writing.ui.activeSuggestion;

export const selectIsSidebarOpen = (state: { writing: WritingState }) =>
  state.writing.ui.sidebarOpen; 
