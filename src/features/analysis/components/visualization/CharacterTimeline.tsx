import React, { useCallback, useEffect, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { useOptimizedState } from '@/features/analysis/components/visualization/hooks/useOptimizedState';
import { performanceMonitor } from '@/features/analysis/components/visualization/performance/monitor';
import { logger } from '@/features/analysis/components/visualization/logging/config';
import { Character, TimelineEvent } from '@/features/analysis/components/visualization/types/analysis';

interface CharacterTimelineProps {
  characters: Character[];
  events: TimelineEvent[];
  onEventClick?: (event: TimelineEvent) => void;
  selectedCharacterId?: string;
  timeRange?: {
    start: number;
    end: number;
  };
}

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension: number;
    events?: TimelineEvent[];
  }>;
}

const COLORS = [
  'rgb(75, 192, 192)',
  'rgb(255, 99, 132)',
  'rgb(54, 162, 235)',
  'rgb(255, 206, 86)',
  'rgb(153, 102, 255)',
  'rgb(255, 159, 64)'
];

export const CharacterTimeline: React.FC<CharacterTimelineProps> = ({
  characters,
  events,
  onEventClick,
  selectedCharacterId,
  timeRange
}) => {
  const [chartData, setChartData] = useOptimizedState<ChartData>(
    {
      labels: [],
      datasets: []
    },
    {
      memoize: true,
      batchTimeMs: 100
    }
  );

  const processChartData = useCallback(() => {
    const startTime = performance.now();
    try {
      // Create a timeline of all events
      const allTimestamps = new Set<number>();
      
      // Add character event timestamps
      characters.forEach(char => {
        char.events?.forEach(event => {
          allTimestamps.add(event.timestamp);
        });
      });

      // Add global event timestamps
      events.forEach(event => {
        allTimestamps.add(event.timestamp);
      });

      // Filter timestamps by timeRange if provided
      const filteredTimestamps = Array.from(allTimestamps)
        .filter(ts => 
          !timeRange || 
          (ts >= timeRange.start && ts <= timeRange.end)
        )
        .sort((a, b) => a - b);

      const labels = filteredTimestamps.map(ts => new Date(ts).toLocaleString());

      // Create datasets for each character
      const datasets = characters.map((char, index) => {
        const characterEvents = char.events || [];
        const eventMap = new Map(characterEvents.map(event => [event.timestamp, event]));
        
        // Calculate character's emotional state/importance at each timestamp
        const data = filteredTimestamps.map(ts => {
          const event = eventMap.get(ts);
          return event ? event.emotionalState || char.importance || 50 : char.importance || 50;
        });

        return {
          label: char.name,
          data,
          borderColor: selectedCharacterId === char.id 
            ? 'var(--primary)' 
            : COLORS[index % COLORS.length],
          backgroundColor: (selectedCharacterId === char.id 
            ? 'var(--primary)' 
            : COLORS[index % COLORS.length]).replace('rgb', 'rgba').replace(')', ', 0.1)'),
          tension: 0.4,
          events: characterEvents
        };
      });

      setChartData({ labels, datasets });

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction('CharacterTimeline', 'processData', duration);
    } catch (error) {
      logger.error('Error processing timeline data:', { error });
    }
  }, [characters, events, selectedCharacterId, timeRange, setChartData]);

  useEffect(() => {
    processChartData();
  }, [processChartData]);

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
            const timestamp = new Date(context.label).getTime();
            const characterEvent = character.events?.find(e => e.timestamp === timestamp);
            const globalEvent = events.find(e => e.timestamp === timestamp);
            
            let label = `${character.name}: ${context.formattedValue}`;
            if (characterEvent) {
              label += ` - ${characterEvent.description}`;
            }
            if (globalEvent) {
              label += ` (${globalEvent.description})`;
            }
            return label;
          }
        }
      },
      annotation: {
        annotations: events.map(event => ({
          type: 'line',
          scaleID: 'x',
          value: new Date(event.timestamp).toLocaleString(),
          borderColor: 'rgba(255, 99, 132, 0.5)',
          borderWidth: 2,
          label: {
            content: event.title,
            enabled: true,
            position: 'top'
          }
        }))
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Emotional State / Importance'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Timeline'
        }
      }
    },
    onClick: (event: any, elements: any[]) => {
      if (elements.length > 0 && onEventClick) {
        const element = elements[0];
        const timestamp = new Date(chartData.labels[element.index]).getTime();
        const characterEvent = characters[element.datasetIndex].events?.find(
          e => e.timestamp === timestamp
        );
        const globalEvent = events.find(e => e.timestamp === timestamp);
        if (characterEvent) {
          onEventClick(characterEvent);
        } else if (globalEvent) {
          onEventClick(globalEvent);
        }
      }
    }
  }), [characters, events, chartData.labels, onEventClick]);

  return (
    <div className="character-timeline w-full h-full min-h-[400px]">
      <Line data={chartData} options={chartOptions} />
    </div>
  );
}; 
