import { useState, useEffect } from 'react';
import { museService } from '@/hooks/services/museService';
import { WritingSuggestion, StyleAnalysis, WritingContext } from '@/hooks/types/muse';

export interface MuseAIState {
  suggestions: WritingSuggestion[];
  styleAnalysis: StyleAnalysis | null;
  isLoading: boolean;
  error: string | null;
}

export const useMuseAI = (context: WritingContext | null) => {
  const [state, setState] = useState<MuseAIState>({
    suggestions: [],
    styleAnalysis: null,
    isLoading: false,
    error: null
  });

  useEffect(() => {
    if (!context) {return;}

    setState((prev: MuseAIState) => ({ ...prev, isLoading: true }));

    try {
      const suggestionSubscription = museService.subscribeSuggestions(suggestions => {
        setState((prev: MuseAIState) => ({
          ...prev,
          suggestions,
          isLoading: false
        }));
      });

      const styleSubscription = museService.subscribeStyle(styleAnalysis => {
        setState((prev: MuseAIState) => ({
          ...prev,
          styleAnalysis,
          isLoading: false
        }));
      });

      museService.setContext(context);

      return () => {
        suggestionSubscription.unsubscribe();
        styleSubscription.unsubscribe();
      };
    } catch (error) {
      setState((prev: MuseAIState) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        isLoading: false
      }));
    }
  }, [context]);

  return state;
}; 
