import { RootState } from '@/store/store';
import { PlotPoint } from '@/features/plot/types/plot.types';

// Basic selectors
export const selectPlotPoints = (state: RootState): PlotPoint[] => state.plot.plotPoints;
export const selectSelectedPointId = (state: RootState): string | null => state.plot.selectedPointId;
export const selectIsLoading = (state: RootState): boolean => state.plot.isLoading;
export const selectError = (state: RootState): string | null => state.plot.error;

// Derived selectors
export const selectSelectedPoint = (state: RootState): PlotPoint | undefined => {
  const points = selectPlotPoints(state);
  const selectedId = selectSelectedPointId(state);
  return points.find(point => point.id === selectedId);
};

export const selectPlotPointsByChapter = (state: RootState): Record<number, PlotPoint[]> => {
  const points = selectPlotPoints(state);
  return points.reduce((acc, point) => {
    if (!acc[point.chapter]) {
      acc[point.chapter] = [];
    }
    acc[point.chapter].push(point);
    return acc;
  }, {} as Record<number, PlotPoint[]>);
};

export const selectPlotPointsByType = (state: RootState): Record<string, PlotPoint[]> => {
  const points = selectPlotPoints(state);
  return points.reduce((acc, point) => {
    if (!acc[point.type]) {
      acc[point.type] = [];
    }
    acc[point.type].push(point);
    return acc;
  }, {} as Record<string, PlotPoint[]>);
};

export const selectChapterRange = (state: RootState): { min: number; max: number } => {
  const points = selectPlotPoints(state);
  if (points.length === 0) {
    return { min: 0, max: 0 };
  }

  return points.reduce(
    (acc, point) => ({
      min: Math.min(acc.min, point.chapter),
      max: Math.max(acc.max, point.chapter),
    }),
    { min: points[0].chapter, max: points[0].chapter }
  );
};

export const selectPlotPointCount = (state: RootState): number => {
  return selectPlotPoints(state).length;
};

export const selectHasPlotPoints = (state: RootState): boolean => {
  return selectPlotPointCount(state) > 0;
};
