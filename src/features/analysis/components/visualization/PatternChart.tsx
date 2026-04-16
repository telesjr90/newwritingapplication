import { ChartData, ChartOptions, ChartType } from '@/types/chart';
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js/auto';
import React, { useCallback, useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';

// Import analysis types
import { EmotionalPoint } from '@/analysis/types/emotions';
import { CharacterRelationship } from '@/analysis/types/relationships';
import { Theme } from '@/analysis/types/themes';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface PatternType {
  type: 'thinking' | 'decision' | 'behavior';
  description: string;
}

interface PatternChartProps {
  data: {
    emotional: EmotionalPoint[];
    themes: Theme[];
    relationships: CharacterRelationship[];
  };
  width?: number;
  height?: number;
  patterns: PatternType[];
  onPatternTypeSelect?: (type: 'thinking' | 'decision' | 'behavior') => void;
}

export const PatternChart: React.FC<PatternChartProps> = ({
  patterns,
  onPatternTypeSelect,
}: PatternChartProps) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (focusedIndex === null) {
        return;
      }

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex((prev: number | null) => (prev === null ? 0 : (prev + 1) % 3));
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((prev: number | null) => (prev === null ? 2 : (prev - 1 + 3) % 3));
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          onPatternTypeSelect?.(
            ['thinking', 'decision', 'behavior'][focusedIndex] as
              | 'thinking'
              | 'decision'
              | 'behavior'
          );
          setActiveIndex(focusedIndex);
          break;
      }
    },
    [focusedIndex, onPatternTypeSelect]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const data: ChartData = {
    labels: ['Thinking', 'Decision', 'Behavior'],
    datasets: [
      {
        label: 'Pattern Types',
        data: [
          patterns.filter(p => p.type === 'thinking').length,
          patterns.filter(p => p.type === 'decision').length,
          patterns.filter(p => p.type === 'behavior').length,
        ],
        backgroundColor: [
          'rgba(54, 162, 235, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
        ].map(color => (activeIndex !== null ? color.replace('0.2', '0.4') : color)),
        borderColor: ['rgba(54, 162, 235, 1)', 'rgba(75, 192, 192, 1)', 'rgba(153, 102, 255, 1)'],
        borderWidth: activeIndex !== null ? 2 : 1,
        hoverBackgroundColor: [
          'rgba(54, 162, 235, 0.4)',
          'rgba(75, 192, 192, 0.4)',
          'rgba(153, 102, 255, 0.4)',
        ],
      },
    ],
  };

  const options: ChartOptions = {
    responsive: true,
    animation: {
      animateScale: true,
      animateRotate: true,
      duration: 500,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          generateLabels: (chart: ChartType) => {
            const defaultLabels = ChartJS.defaults.plugins.legend.labels.generateLabels(chart);
            return defaultLabels.map((label, i) => ({
              text: label.text || '',
              fillStyle:
                activeIndex === i
                  ? (label.fillStyle as string).replace('0.2', '0.4')
                  : (label.fillStyle as string),
              strokeStyle: (label.strokeStyle as string) || '',
              hidden: false,
              lineCap: focusedIndex === i ? 'round' : 'butt',
              lineWidth: focusedIndex === i ? 2 : 1,
            }));
          },
        },
      },
      tooltip: {
        callbacks: {
          label: context => {
            const type = ['thinking', 'decision', 'behavior'][context.dataIndex];
            const count = patterns.filter(p => p.type === type).length;
            const examples = patterns
              .filter(p => p.type === type)
              .slice(0, 2)
              .map(p => p.description);

            return [`${type}: ${count} patterns`, ...examples.map(ex => `• ${ex}`)];
          },
        },
      },
    },
  };

  return (
    <div
      className="w-full max-w-md mx-auto"
      tabIndex={0}
      role="group"
      aria-label="Pattern type distribution"
      onFocus={() => setFocusedIndex(0)}
      onBlur={() => setFocusedIndex(null)}
    >
      <Pie data={data} options={options} />
      <div className="mt-4 text-sm text-gray-600" role="status" aria-live="polite">
        {focusedIndex !== null && (
          <p>
            Use arrow keys to navigate. Press Enter to select{' '}
            {['thinking', 'decision', 'behavior'][focusedIndex]} patterns.
          </p>
        )}
      </div>
    </div>
  );
};
