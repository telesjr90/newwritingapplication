import { useMemo, useState } from 'react';
import {
  Conflict,
  NarrativeAnalysisResult,
  PlotPoint,
  StoryArc,
} from '@/features/analysis/hooks/types/narrative';

interface UseNarrativeAnalysisResult {
  selectedPlotPoint: PlotPoint | null;
  setSelectedPlotPoint: (point: PlotPoint | null) => void;
  selectedArc: StoryArc | null;
  setSelectedArc: (arc: StoryArc | null) => void;
  selectedConflict: Conflict | null;
  setSelectedConflict: (conflict: Conflict | null) => void;
  plotStructure: {
    setup: PlotPoint[];
    risingAction: PlotPoint[];
    climax: PlotPoint[];
    fallingAction: PlotPoint[];
    resolution: PlotPoint[];
  };
  arcProgress: { arcId: string; progress: number }[];
  conflictIntensity: { conflictId: string; intensity: number }[];
  pacingMetrics: {
    averageTempo: number;
    averageTension: number;
    peakChapter: number;
    resolution: number;
  };
}

export const useNarrativeAnalysis = (
  data: NarrativeAnalysisResult
): UseNarrativeAnalysisResult => {
  // State for selected items
  const [selectedPlotPoint, setSelectedPlotPoint] = useState<PlotPoint | null>(
    null
  );
  const [selectedArc, setSelectedArc] = useState<StoryArc | null>(null);
  const [selectedConflict, setSelectedConflict] = useState<Conflict | null>(
    null
  );

  // Organize plot points by type
  const plotStructure = useMemo(() => {
    return {
      setup: data.plotPoints.filter(p => p.type === 'setup'),
      risingAction: data.plotPoints.filter(p => p.type === 'rising_action'),
      climax: data.plotPoints.filter(p => p.type === 'climax'),
      fallingAction: data.plotPoints.filter(p => p.type === 'falling_action'),
      resolution: data.plotPoints.filter(p => p.type === 'resolution'),
    };
  }, [data.plotPoints]);

  // Calculate arc progress
  const arcProgress = useMemo(() => {
    return data.storyArcs.map(arc => {
      const totalPoints = arc.plotPoints.length;
      const resolvedPoints =
        arc.resolution.status === 'resolved'
          ? totalPoints
          : arc.resolution.status === 'partial'
          ? Math.floor(totalPoints * 0.5)
          : 0;
      return {
        arcId: arc.id,
        progress: resolvedPoints / totalPoints,
      };
    });
  }, [data.storyArcs]);

  // Calculate conflict intensity
  const conflictIntensity = useMemo(() => {
    return data.conflicts.map(conflict => ({
      conflictId: conflict.id,
      intensity:
        conflict.intensity *
        (conflict.resolution ? 1 - conflict.resolution.impact : 1),
    }));
  }, [data.conflicts]);

  // Calculate pacing metrics
  const pacingMetrics = useMemo(() => {
    const pacing = data.metrics.pacing.byChapter;
    const averageTempo =
      pacing.reduce((sum, p) => sum + p.tempo, 0) / pacing.length;
    const averageTension =
      pacing.reduce((sum, p) => sum + p.tension, 0) / pacing.length;

    // Find peak tension chapter
    const peakChapter = pacing.reduce(
      (peak, current) =>
        current.tension > pacing[peak].tension ? current.chapter : peak,
      0
    );

    // Calculate resolution (how well tension is resolved)
    const maxTension = Math.max(...pacing.map(p => p.tension));
    const finalTension = pacing[pacing.length - 1].tension;
    const resolution = 1 - finalTension / maxTension;

    return {
      averageTempo,
      averageTension,
      peakChapter,
      resolution,
    };
  }, [data.metrics.pacing.byChapter]);

  return {
    selectedPlotPoint,
    setSelectedPlotPoint,
    selectedArc,
    setSelectedArc,
    selectedConflict,
    setSelectedConflict,
    plotStructure,
    arcProgress,
    conflictIntensity,
    pacingMetrics,
  };
};
