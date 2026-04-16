import { useState, useEffect } from 'react';
import { TraitAnalysis } from '@/hooks/types/analysis';
import { traitAnalyzer } from '@/hooks/services/traitAnalyzer';

interface TraitAnalysisState {
  analysis: TraitAnalysis | null;
  loading: boolean;
  error: Error | null;
}

export const useTraitAnalysis = (characterId: string) => {
  const [state, setState] = useState<TraitAnalysisState>({
    analysis: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    const analyzeCharacter = async () => {
      try {
        setState((prev: TraitAnalysisState) => ({ ...prev, loading: true, error: null }));
        
        // Simulate API delay for demonstration
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const analysis = await traitAnalyzer.analyzeCharacter({
          id: characterId,
          name: `Character ${characterId}`,
          dialogue: [],
          actions: [],
          decisions: [],
          relationships: [],
          arc: {
            startState: 'initial',
            endState: 'final',
            progression: []
          }
        });

        setState({
          analysis,
          loading: false,
          error: null
        });
      } catch (error) {
        setState({
          analysis: null,
          loading: false,
          error: error instanceof Error ? error : new Error('An error occurred')
        });
      }
    };

    analyzeCharacter();
  }, [characterId]);

  return state;
}; 
