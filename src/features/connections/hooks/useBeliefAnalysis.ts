import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from 'src/store/hooks';
import type { BeliefNode } from 'src/types/analysis';

export const useBeliefAnalysis = (documentId: string) => {
  const [selectedBelief, setSelectedBelief] = useState<BeliefNode | null>(null);
  const { results } = useAppSelector(state => state.analysis);
  const result = results[documentId];

  const beliefs = result?.components.beliefs || [];

  const handleBeliefSelect = useCallback((belief: BeliefNode) => {
    setSelectedBelief(belief);
  }, []);

  // Reset selection when document changes
  useEffect(() => {
    setSelectedBelief(null);
  }, [documentId]);

  return {
    beliefs,
    selectedBelief,
    onBeliefSelect: handleBeliefSelect,
  };
};
