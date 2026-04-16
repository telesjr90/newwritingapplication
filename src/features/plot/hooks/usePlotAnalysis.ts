import { useCallback, useState } from 'react';
import type { PlotAnalysisResult, PlotStructure } from '../types/plot.types';

interface UsePlotAnalysisReturn {
  analysis: PlotAnalysisResult | null;
  loading: boolean;
  error: string | null;
  analyzePlot: (plot: PlotStructure) => Promise<void>;
}

export const usePlotAnalysis = (plotId: string): UsePlotAnalysisReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PlotAnalysisResult | null>(null);

  const analyzePlot = useCallback(
    async (plot: PlotStructure) => {
      try {
        setLoading(true);
        setError(null);

        // Analyze plot structure
        const structure = analyzeStructure(plot);

        // Analyze pacing
        const pacing = analyzePacing(plot);

        // Analyze tension
        const tension = analyzeTension(plot);

        // Analyze coherence
        const coherence = analyzeCoherence(plot);

        // Combine analysis results
        const result: PlotAnalysisResult = {
          pacing,
          tension,
          coherence,
          thematicStrength: calculateThematicStrength(plot),
          suggestions: [],
          strengths: [],
          weaknesses: [],
        };

        setAnalysis(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred during analysis');
      } finally {
        setLoading(false);
      }
    },
    [plotId]
  );

  return {
    analysis,
    loading,
    error,
    analyzePlot,
  };
};

// Helper functions
const analyzeStructure = (plot: PlotStructure) => {
  const hasType = (type: string) => plot.plotPoints.some(p => p.type === type);
  return {
    hasIncitingIncident: hasType('INCITING_INCIDENT'),
    hasMidpoint: hasType('MIDPOINT'),
    hasClimax: hasType('CLIMAX'),
    hasResolution: hasType('RESOLUTION'),
  };
};

const analyzePacing = (plot: PlotStructure) => {
  // Calculate average pacing score based on plot points distribution
  const points = plot.plotPoints.sort((a, b) => a.chapter - b.chapter);
  let pacingScore = 100;

  points.forEach((point, index) => {
    if (index > 0) {
      const gap = point.chapter - points[index - 1].chapter;
      if (gap > 3) {
        pacingScore -= 10;
      }
      if (gap > 5) {
        pacingScore -= 15;
      }
    }
  });

  return Math.max(0, Math.min(100, pacingScore));
};

const analyzeTension = (plot: PlotStructure) => {
  // Calculate tension based on plot point types and impact
  let tensionScore = 100;
  const points = plot.plotPoints;

  points.forEach((point, index) => {
    if (point.impact === 'major') {
      tensionScore += 10;
    }
    if (point.type === 'CLIMAX') {
      tensionScore += 15;
    }
    if (index > 0 && points[index - 1].type === 'CLIMAX' && point.type === 'CLIMAX') {
      tensionScore -= 20; // Penalize multiple climaxes too close together
    }
  });

  return Math.max(0, Math.min(100, tensionScore));
};

const analyzeCoherence = (plot: PlotStructure) => {
  // Calculate coherence based on plot structure and flow
  let coherenceScore = 100;
  const points = plot.plotPoints;

  points.forEach((point, index) => {
    if (index > 0) {
      const prevPoint = points[index - 1];
      if (prevPoint.type === 'RESOLUTION' && point.type === 'INCITING_INCIDENT') {
        coherenceScore -= 20;
      }
    }
  });

  return Math.max(0, Math.min(100, coherenceScore));
};

const calculateThematicStrength = (plot: PlotStructure) => {
  // Calculate thematic strength based on theme consistency across acts
  let thematicScore = 100;
  const allThemes = new Set<string>();

  plot.acts.forEach(act => {
    act.themes.forEach(theme => allThemes.add(theme));
    act.scenes.forEach(scene => {
      scene.themes.forEach(theme => allThemes.add(theme));
    });
  });

  // Penalize for too many or too few themes
  if (allThemes.size < 2) {
    thematicScore -= 30;
  }
  if (allThemes.size > 8) {
    thematicScore -= 20;
  }

  return Math.max(0, Math.min(100, thematicScore));
};
