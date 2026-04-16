import { Chart, ChartConfiguration, ChartData } from 'chart.js/auto';
import React, { useEffect, useRef } from 'react';
import { CharacterAnalysis } from '../../../analysis/engines/hybrid/components/DramaticaProcessor';
import { AnalysisResult } from '../services/characterAnalysis.js';

interface BaseArcVisualizerProps {
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
}

interface StandardArcVisualizerProps extends BaseArcVisualizerProps {
  characterArcs: AnalysisResult;
  selectedCharacterId?: string;
  onPointClick?: (characterId: string, pointIndex: number) => void;
  mode?: 'standard';
}

interface DramaticaArcVisualizerProps extends BaseArcVisualizerProps {
  characterAnalysis: CharacterAnalysis;
  showDramaticaElements?: boolean;
  mode: 'dramatica';
}

type ArcVisualizerProps = StandardArcVisualizerProps | DramaticaArcVisualizerProps;

export const ArcVisualizer: React.FC<ArcVisualizerProps> = (props) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart>();

  useEffect(() => {
    if (!chartRef.current) {
      return;
    }

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Prepare data and config based on mode
    const { data, config } = props.mode === 'dramatica'
      ? prepareDramaticaChart(props)
      : prepareStandardChart(props as StandardArcVisualizerProps);

    // Create new chart
    chartInstance.current = new Chart(chartRef.current, config);

    // Cleanup
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [props]);

  return (
    <canvas
      ref={chartRef}
      width={props.width || 800}
      height={props.height || 400}
      style={{ width: '100%', height: '100%' }}
    />
  );
};

function prepareStandardChart(props: StandardArcVisualizerProps): { data: ChartData; config: ChartConfiguration } {
  const { characterArcs, selectedCharacterId, theme = 'light', onPointClick } = props;

  const data = prepareChartData(characterArcs, selectedCharacterId, theme);
  const config = createChartConfig(data, theme, onPointClick);

  return { data, config };
}

function prepareDramaticaChart(props: DramaticaArcVisualizerProps): { data: ChartData; config: ChartConfiguration } {
  const { characterAnalysis, theme = 'light', showDramaticaElements = true } = props;

  const data: ChartData = {
    datasets: [
      {
        label: 'Character Arc',
        data: characterAnalysis.arcProgression.map(point => ({
          x: point.position,
          y: point.confidence * 100,
          dramaticaElement: point.dramaticaElement,
          state: point.state
        })),
        borderColor: theme === 'light' ? 'rgb(75, 192, 192)' : 'rgb(134, 239, 239)',
        tension: 0.4,
        fill: false
      },
      // Add Dramatica elements dataset if enabled
      ...(showDramaticaElements && characterAnalysis.arcProgression.some(p => p.dramaticaElement) ? [{
        label: 'Dramatica Elements',
        data: characterAnalysis.arcProgression
          .filter(point => point.dramaticaElement)
          .map(point => ({
            x: point.position,
            y: point.confidence * 100,
            dramaticaElement: point.dramaticaElement,
            state: point.state
          })),
        borderColor: theme === 'light' ? 'rgb(153, 102, 255)' : 'rgb(192, 160, 255)',
        pointStyle: 'star',
        pointRadius: 8,
        showLine: false
      }] : [])
    ]
  };

  const config: ChartConfiguration = {
    type: 'line',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const point = context.raw;
              const labels = [
                `State: ${point.state}`,
                `Confidence: ${point.y.toFixed(1)}%`
              ];

              if (point.dramaticaElement) {
                labels.push(`Dramatica: ${point.dramaticaElement}`);
              }

              return labels;
            }
          }
        },
        legend: {
          position: 'top',
          labels: {
            color: theme === 'light' ? '#374151' : '#E5E7EB',
            padding: 16
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          position: 'bottom',
          title: {
            display: true,
            text: 'Story Progress',
            color: theme === 'light' ? '#374151' : '#E5E7EB'
          },
          grid: {
            color: theme === 'light' ? '#E5E7EB' : '#374151'
          }
        },
        y: {
          beginAtZero: true,
          max: 100,
          title: {
            display: true,
            text: 'Character State',
            color: theme === 'light' ? '#374151' : '#E5E7EB'
          },
          grid: {
            color: theme === 'light' ? '#E5E7EB' : '#374151'
          }
        }
      }
    }
  };

  return { data, config };
}

function prepareChartData(
  characterArcs: AnalysisResult,
  selectedCharacterId?: string,
  theme: 'light' | 'dark' = 'light'
): ChartData {
  const datasets = [];
  const maxPosition = Math.max(
    ...Array.from(characterArcs.arcs.values()).map(arc => arc.points.length)
  );

  for (const [characterId, arc] of characterArcs.arcs.entries()) {
    const isSelected = selectedCharacterId === characterId;
    const colors = getPointColors(
      arc.points.map(p => p.type),
      theme
    );

    datasets.push({
      label: characterId,
      data: arc.points.map((point, index) => ({
        x: index,
        y: calculateYValue(point),
        ...point,
      })),
      borderColor: isSelected ? '#3B82F6' : theme === 'light' ? '#9CA3AF' : '#4B5563',
      backgroundColor: colors,
      borderWidth: isSelected ? 3 : 1,
      tension: 0.4,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointBorderWidth: 2,
      pointBorderColor: isSelected ? '#3B82F6' : theme === 'light' ? '#9CA3AF' : '#4B5563',
    });
  }

  return {
    labels: Array.from({ length: maxPosition }, (_, i) => `Point ${i + 1}`),
    datasets,
  };
}

function calculateYValue(point: { type: string; confidence: number; growth: number }): number {
  const typeMultiplier =
    {
      setup: 0.2,
      development: 0.5,
      crisis: 0.8,
      resolution: 1.0,
    }[point.type] || 0.5;

  return point.confidence * point.growth * typeMultiplier * 100;
}

function getPointColors(types: string[], theme: 'light' | 'dark'): string[] {
  return types.map(type => {
    const isDark = theme === 'dark';
    switch (type) {
      case 'setup':
        return isDark ? '#047857' : '#10B981';
      case 'development':
        return isDark ? '#1D4ED8' : '#3B82F6';
      case 'crisis':
        return isDark ? '#B91C1C' : '#EF4444';
      case 'resolution':
        return isDark ? '#7C3AED' : '#8B5CF6';
      default:
        return isDark ? '#4B5563' : '#9CA3AF';
    }
  });
}

function createChartConfig(
  data: ChartData,
  theme: 'light' | 'dark',
  onPointClick?: (characterId: string, pointIndex: number) => void
): ChartConfiguration {
  const isDark = theme === 'dark';

  return {
    type: 'line',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: true,
        mode: 'index',
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: isDark ? '#E5E7EB' : '#374151',
            padding: 16,
          },
        },
        tooltip: {
          backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
          titleColor: isDark ? '#E5E7EB' : '#374151',
          bodyColor: isDark ? '#E5E7EB' : '#374151',
          borderColor: isDark ? '#374151' : '#E5E7EB',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: context => {
              const point = context.raw as any;
              return [
                `Type: ${point.type}`,
                `Growth: ${(point.growth * 100).toFixed(1)}%`,
                `Confidence: ${(point.confidence * 100).toFixed(1)}%`,
              ];
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: isDark ? '#374151' : '#E5E7EB',
          },
          ticks: {
            color: isDark ? '#E5E7EB' : '#374151',
          },
        },
        y: {
          beginAtZero: true,
          max: 100,
          grid: {
            color: isDark ? '#374151' : '#E5E7EB',
          },
          ticks: {
            color: isDark ? '#E5E7EB' : '#374151',
            callback: value => `${value}%`,
          },
        },
      },
      onClick: (event, elements) => {
        if (elements.length > 0 && onPointClick) {
          const element = elements[0];
          const datasetIndex = element.datasetIndex;
          const index = element.index;
          const characterId = data.datasets[datasetIndex].label!;
          onPointClick(characterId, index);
        }
      },
    },
  };
}
