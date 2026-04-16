import { useCallback, useEffect, useState } from 'react';
import { useDramatica } from '@/features/ai/hooks/contexts/DramaticaContext';
import {
  AnalysisRequest,
  DramaticaAnalysis,
  DramaticaCharacter,
  StoryStructure,
  StoryTheme,
} from '@/features/ai/hooks/types';

type AnalysisOptions = {
  autoAnalyze?: boolean;
  analysisDelay?: number;
  minTextLength?: number;
} & Required<AnalysisRequest>['options'];

interface AnalysisStats {
  characterCount: number;
  themeCount: number;
  plotPoints: number;
  averageConfidence: number;
  completeness: number;
}

export function useDramaticaAnalysis(
  initialText: string = '',
  options: Partial<AnalysisOptions> = {}
) {
  const {
    autoAnalyze = false,
    analysisDelay = 1000,
    minTextLength = 100,
    ...analysisOptions
  } = options;

  const { state, analyze, clearAnalysis } = useDramatica();
  const [text, setText] = useState(initialText);
  const [analysisTimer, setAnalysisTimer] = useState<NodeJS.Timeout | null>(
    null
  );
  const [stats, setStats] = useState<AnalysisStats | null>(null);

  useEffect(() => {
    if (autoAnalyze && text.length >= minTextLength) {
      if (analysisTimer) {
        clearTimeout(analysisTimer);
      }

      const timer = setTimeout(() => {
        void analyzeText(text);
      }, analysisDelay);

      setAnalysisTimer(timer);
    }

    return () => {
      if (analysisTimer) {
        clearTimeout(analysisTimer);
      }
    };
  }, [text, autoAnalyze, minTextLength, analysisDelay]);

  useEffect(() => {
    if (state.analysis) {
      setStats(calculateAnalysisStats(state.analysis));
    }
  }, [state.analysis]);

  const analyzeText = useCallback(
    async (textToAnalyze: string) => {
      if (textToAnalyze.length < minTextLength) {
        return;
      }

      await analyze({
        text: textToAnalyze,
        options: analysisOptions,
      });
    },
    [analyze, minTextLength, analysisOptions]
  );

  const updateText = useCallback((newText: string) => {
    setText(newText);
  }, []);

  const reset = useCallback(() => {
    setText('');
    clearAnalysis();
    setStats(null);
  }, [clearAnalysis]);

  const getMainCharacter = useCallback((): DramaticaCharacter | null => {
    return state.analysis?.mainCharacter || null;
  }, [state.analysis]);

  const getImpactCharacter = useCallback((): DramaticaCharacter | null => {
    return state.analysis?.impactCharacter || null;
  }, [state.analysis]);

  const getStoryStructure = useCallback((): StoryStructure | null => {
    return state.analysis?.structure || null;
  }, [state.analysis]);

  const getThemes = useCallback((): StoryTheme | null => {
    return state.analysis?.theme || null;
  }, [state.analysis]);

  const getAnalysisStats = useCallback((): AnalysisStats | null => {
    return stats;
  }, [stats]);

  const calculateAnalysisStats = (
    analysis: DramaticaAnalysis
  ): AnalysisStats => {
    const characterCount =
      analysis.mainCharacter && analysis.impactCharacter ? 2 : 1;
    const themeCount = analysis.theme?.elements?.length || 0;
    const plotPoints = analysis.structure.acts.reduce(
      (total, act) =>
        total +
        act.scenes.reduce(
          (sceneTotal, scene) => sceneTotal + scene.plotPoints.length,
          0
        ),
      0
    );

    return {
      characterCount,
      themeCount,
      plotPoints,
      averageConfidence: analysis.confidence,
      completeness: calculateCompleteness(analysis),
    };
  };

  const calculateCompleteness = (analysis: DramaticaAnalysis): number => {
    const requiredElements = [
      !!analysis.mainCharacter,
      !!analysis.impactCharacter,
      !!analysis.theme,
      !!analysis.structure,
      !!analysis.throughlines,
      !!analysis.domains,
    ];

    return requiredElements.filter(Boolean).length / requiredElements.length;
  };

  return {
    text,
    updateText,
    analyzeText,
    reset,
    isAnalyzing: state.isAnalyzing,
    progress: state.progress,
    error: state.error,
    analysis: state.analysis,
    stats,
    getMainCharacter,
    getImpactCharacter,
    getStoryStructure,
    getThemes,
    getAnalysisStats,
  };
}
