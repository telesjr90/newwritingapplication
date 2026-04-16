import { useMemo } from 'react';
import { ChartDataPoint, StyleMetric, ThemeFrequencyData } from '@/hooks/types/visualization';

interface UseChartDataProps {
  rawData: any;
  type: 'basic' | 'theme' | 'metrics' | 'progress';
}

export const useChartData = ({ rawData, type }: UseChartDataProps) => {
  const processedData = useMemo(() => {
    switch (type) {
      case 'basic':
        return processBasicStats(rawData);
      case 'theme':
        return processThemeFrequency(rawData);
      case 'metrics':
        return processWritingMetrics(rawData);
      case 'progress':
        return processProgress(rawData);
      default:
        return [];
    }
  }, [rawData, type]);

  return processedData;
};

const processBasicStats = (data: any): ChartDataPoint[] => {
  try {
    return Object.entries(data).map(([label, value]) => ({
      label,
      value: typeof value === 'number' ? value : 0,
    }));
  } catch (error) {
    console.error('Error processing basic stats:', error);
    return [];
  }
};

const processThemeFrequency = (data: any): ThemeFrequencyData[] => {
  try {
    return Object.entries(data).map(([theme, frequency]) => ({
      theme,
      frequency: typeof frequency === 'number' ? frequency : 0,
    }));
  } catch (error) {
    console.error('Error processing theme frequency:', error);
    return [];
  }
};

const processWritingMetrics = (data: any): StyleMetric[] => {
  try {
    return Object.entries(data).map(([category, metrics]) => ({
      category,
      value: typeof metrics.value === 'number' ? metrics.value : 0,
      benchmark: typeof metrics.benchmark === 'number' ? metrics.benchmark : 0,
    }));
  } catch (error) {
    console.error('Error processing writing metrics:', error);
    return [];
  }
};

const processProgress = (data: any): ChartDataPoint[] => {
  try {
    if (Array.isArray(data)) {
      return data.map((point, index) => ({
        label: point.timestamp || `Point ${index + 1}`,
        value: typeof point.value === 'number' ? point.value : 0,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error processing progress data:', error);
    return [];
  }
};
