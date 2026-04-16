import { WritingState, WritingAction } from '@/store/writing/types/writing';

const initialState: WritingState = {
  mode: 'write',
  analysis: {
    metrics: {
      readabilityScore: 0,
      sentenceComplexity: [],
      hardToReadSentences: 0,
      avgWordsPerSentence: 0,
      suggestions: [],
      writingLevel: 'Beginner',
      criteria: {
        wordVariety: 0,
        sentenceComplexity: 0,
        grammarAccuracy: 0,
        styleConsistency: 0,
      },
      progress: 0,
    },
    suggestions: [],
    statistics: {
      complexity: {
        simple: 0,
        moderate: 0,
        complex: 0,
      },
      wordUsage: {
        unique: 0,
        repeated: 0,
        advanced: 0,
      },
      qualityMetrics: {
        clarity: 0,
        engagement: 0,
        flow: 0,
      },
    },
  },
  document: {
    current: '',
    versions: [],
  },
  ui: {
    selectedHighlight: null,
    activeSuggestion: null,
    sidebarOpen: true,
  },
};

export const writingReducer = (
  state: WritingState = initialState,
  action: WritingAction
): WritingState => {
  switch (action.type) {
    case 'SET_MODE':
      return {
        ...state,
        mode: action.payload,
      };

    case 'UPDATE_CONTENT':
      return {
        ...state,
        document: {
          ...state.document,
          current: action.payload,
        },
      };

    case 'UPDATE_METRICS':
      return {
        ...state,
        analysis: {
          ...state.analysis,
          metrics: action.payload,
        },
      };

    case 'ADD_SUGGESTION':
      return {
        ...state,
        analysis: {
          ...state.analysis,
          suggestions: [...state.analysis.suggestions, action.payload],
        },
      };

    case 'APPLY_SUGGESTION': {
      const suggestion = state.analysis.suggestions.find(s => s.id === action.payload);
      if (!suggestion) {return state;}

      const currentContent = state.document.current;
      const { start, end } = suggestion.position;
      const newContent =
        currentContent.slice(0, start) +
        suggestion.suggestedText +
        currentContent.slice(end);

      return {
        ...state,
        document: {
          ...state.document,
          current: newContent,
          versions: [
            ...state.document.versions,
            {
              id: Date.now().toString(),
              timestamp: new Date(),
              wordCount: newContent.split(/\s+/).length,
              changes: {
                added: suggestion.suggestedText.length,
                removed: suggestion.originalText.length,
                modified: 1,
              },
              snapshot: newContent,
            },
          ],
        },
        analysis: {
          ...state.analysis,
          suggestions: state.analysis.suggestions.filter(s => s.id !== action.payload),
        },
      };
    }

    case 'DISMISS_SUGGESTION':
      return {
        ...state,
        analysis: {
          ...state.analysis,
          suggestions: state.analysis.suggestions.filter(s => s.id !== action.payload),
        },
      };

    case 'SET_SELECTED_HIGHLIGHT':
      return {
        ...state,
        ui: {
          ...state.ui,
          selectedHighlight: action.payload,
        },
      };

    case 'SELECT_METRIC':
      return {
        ...state,
        ui: {
          ...state.ui,
          selectedMetric: action.payload,
        },
      };

    case 'UPDATE_STATISTICS':
      return {
        ...state,
        analysis: {
          ...state.analysis,
          statistics: action.payload,
        },
      };

    default:
      return state;
  }
}; 
