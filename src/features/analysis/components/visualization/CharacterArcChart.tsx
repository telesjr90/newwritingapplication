import React, { useCallback, useEffect, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { useOptimizedState } from '@/features/analysis/components/visualization/hooks/useOptimizedState';
import { performanceMonitor } from '@/features/analysis/components/visualization/performance/monitor';
import { logger } from '@/features/analysis/components/visualization/logging/config';

interface CharacterArc {
  id: string;
  name: string;
  arc: Array<{
    timestamp: number;
    value: number;
    event?: string;
  }>;
}

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension: number;
  }>;
}

interface CharacterArcChartProps {
  characters: CharacterArc[];
  onPointClick?: (characterId: string, index: number) => void;
}

const COLORS = [
  'rgb(75, 192, 192)',
  'rgb(255, 99, 132)',
  'rgb(54, 162, 235)',
  'rgb(255, 206, 86)',
  'rgb(153, 102, 255)',
  'rgb(255, 159, 64)'
];

export const CharacterArcChart = ({ characters, onPointClick }: CharacterArcChartProps): React.ReactElement => {
  const [chartData, setChartData] = useOptimizedState<ChartData>(
    {
      labels: [],
      datasets: []
    },
    {
      memoize: true,
      batchTimeMs: 100, // Batch updates within 100ms
      onBatchComplete: (updates) => {
        logger.debug('Chart data updated', {
          datasetCount: updates[updates.length - 1].datasets.length,
          pointCount: updates[updates.length - 1].labels.length
        });
      }
    }
  );

  const processChartData = useCallback(() => {
    const startTime = performance.now();
    try {
      // Find all unique timestamps across all characters
      const timestamps = new Set<number>();
      characters.forEach(char => {
        char.arc.forEach(point => {
          timestamps.add(point.timestamp);
        });
      });

      // Sort timestamps and format as labels
      const sortedTimestamps = Array.from(timestamps).sort((a, b) => a - b);
      const labels = sortedTimestamps.map(ts => new Date(ts).toLocaleTimeString());

      // Create datasets for each character
      const datasets = characters.map((char, index) => {
        // Create a map of timestamp to value for efficient lookup
        const valueMap = new Map(char.arc.map(point => [point.timestamp, point.value]));
        
        // Fill in values for all timestamps, using the last known value for gaps
        let lastValue = 0;
        const data = sortedTimestamps.map(ts => {
          const value = valueMap.get(ts);
          if (value !== undefined) {
            lastValue = value;
            return value;
          }
          return lastValue;
        });

        return {
          label: char.name,
          data,
          borderColor: COLORS[index % COLORS.length],
          backgroundColor: COLORS[index % COLORS.length].replace('rgb', 'rgba').replace(')', ', 0.1)'),
          tension: 0.4
        };
      });

      setChartData({ labels, datasets }, 'high');

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction('CharacterArcChart', 'processData', duration);
      logger.debug('Chart data processed', { duration });
    } catch (error) {
      logger.error('Error processing chart data:', { error });
    }
  }, [characters, setChartData]);

  useEffect(() => {
    processChartData();
  }, [characters, processChartData]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context: any) => {
            const character = characters[context.datasetIndex];
            const point = character.arc[context.dataIndex];
            return point?.event
              ? `${character.name}: ${context.formattedValue} (${point.event})`
              : `${character.name}: ${context.formattedValue}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100
      }
    },
    onClick: (event: any, elements: any[]) => {
      if (elements.length > 0 && onPointClick) {
        const element = elements[0];
        const characterId = characters[element.datasetIndex].id;
        onPointClick(characterId, element.index);
      }
    }
  }), [characters, onPointClick]);

  return (
    <div className="w-full h-full min-h-[400px]">
      <Line data={chartData} options={chartOptions} />
    </div>
  );
}; 
