import { Chart } from 'chart.js/auto';
import { debounce } from 'lodash';
import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface StoryMetrics {
  pacing: {
    overall: number;
    byChapter: { chapter: string; value: number }[];
    sceneBreakdown: {
      action: number;
      dialogue: number;
      exposition: number;
    };
  };
  complexity: {
    readability: number;
    sentenceVariety: number;
    vocabularyRichness: number;
  };
  emotions: {
    primary: string;
    intensity: number;
    distribution: Record<string, number>;
  };
}

interface VisualizationOptions {
  updateInterval: number;
  theme: {
    background: string;
    text: string;
    grid: string;
    colors: string[];
  };
}

interface StoryMetricsProps {
  metrics: StoryMetrics;
  options?: Partial<VisualizationOptions>;
  onMetricsUpdate?: (metrics: StoryMetrics) => void;
}

export const StoryMetrics: React.FC<StoryMetricsProps> = ({
  metrics,
  options = {},
  onMetricsUpdate,
}) => {
  const [currentMetrics, setCurrentMetrics] = useState<StoryMetrics>(metrics);
  const pacingChartRef = useRef<HTMLCanvasElement>(null);
  const complexityChartRef = useRef<HTMLCanvasElement>(null);
  const emotionsChartRef = useRef<HTMLCanvasElement>(null);
  const chartsRef = useRef<{ [key: string]: Chart | null }>({});

  const defaultOptions: VisualizationOptions = {
    updateInterval: 1000,
    theme: {
      background: '#ffffff',
      text: '#2d3748',
      grid: '#e2e8f0',
      colors: ['#4299e1', '#48bb78', '#ed8936', '#ed64a6'],
    },
  };

  const mergedOptions = { ...defaultOptions, ...options };

  const initializeCharts = useCallback(() => {
    // Initialize Pacing Chart
    if (pacingChartRef.current) {
      chartsRef.current.pacing = new Chart(pacingChartRef.current, {
        type: 'bar',
        data: {
          labels: currentMetrics.pacing.byChapter.map(c => c.chapter),
          datasets: [
            {
              label: 'Pacing',
              data: currentMetrics.pacing.byChapter.map(c => c.value),
              backgroundColor: mergedOptions.theme.colors[0],
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            title: { display: true, text: 'Story Pacing' },
          },
        },
      });
    }

    // Initialize Complexity Chart
    if (complexityChartRef.current) {
      chartsRef.current.complexity = new Chart(complexityChartRef.current, {
        type: 'radar',
        data: {
          labels: ['Readability', 'Sentence Variety', 'Vocabulary'],
          datasets: [
            {
              label: 'Complexity Metrics',
              data: [
                currentMetrics.complexity.readability,
                currentMetrics.complexity.sentenceVariety,
                currentMetrics.complexity.vocabularyRichness,
              ],
              backgroundColor: `${mergedOptions.theme.colors[1]}40`,
              borderColor: mergedOptions.theme.colors[1],
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            title: { display: true, text: 'Writing Complexity' },
          },
        },
      });
    }

    // Initialize Emotions Chart
    if (emotionsChartRef.current) {
      chartsRef.current.emotions = new Chart(emotionsChartRef.current, {
        type: 'doughnut',
        data: {
          labels: Object.keys(currentMetrics.emotions.distribution),
          datasets: [
            {
              data: Object.values(currentMetrics.emotions.distribution),
              backgroundColor: mergedOptions.theme.colors,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            title: { display: true, text: 'Emotional Distribution' },
          },
        },
      });
    }
  }, [currentMetrics, mergedOptions]);

  const updateCharts = useCallback(
    debounce((newMetrics: StoryMetrics) => {
      if (chartsRef.current.pacing) {
        chartsRef.current.pacing.data.labels = newMetrics.pacing.byChapter.map(
          c => c.chapter
        );
        chartsRef.current.pacing.data.datasets[0].data =
          newMetrics.pacing.byChapter.map(c => c.value);
        chartsRef.current.pacing.update();
      }

      if (chartsRef.current.complexity) {
        chartsRef.current.complexity.data.datasets[0].data = [
          newMetrics.complexity.readability,
          newMetrics.complexity.sentenceVariety,
          newMetrics.complexity.vocabularyRichness,
        ];
        chartsRef.current.complexity.update();
      }

      if (chartsRef.current.emotions) {
        chartsRef.current.emotions.data.labels = Object.keys(
          newMetrics.emotions.distribution
        );
        chartsRef.current.emotions.data.datasets[0].data = Object.values(
          newMetrics.emotions.distribution
        );
        chartsRef.current.emotions.update();
      }

      onMetricsUpdate?.(newMetrics);
    }, mergedOptions.updateInterval),
    [mergedOptions.updateInterval, onMetricsUpdate]
  );

  useEffect(() => {
    initializeCharts();
    return () => {
      Object.values(chartsRef.current).forEach(chart => chart?.destroy());
    };
  }, [initializeCharts]);

  useEffect(() => {
    setCurrentMetrics(metrics);
    updateCharts(metrics);
  }, [metrics, updateCharts]);

  return (
    <div className="story-metrics grid grid-cols-2 gap-4 p-4">
      <div className="col-span-2">
        <canvas ref={pacingChartRef} />
      </div>
      <div>
        <canvas ref={complexityChartRef} />
      </div>
      <div>
        <canvas ref={emotionsChartRef} />
      </div>
    </div>
  );
};
