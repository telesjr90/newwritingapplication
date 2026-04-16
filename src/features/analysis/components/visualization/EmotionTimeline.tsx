import React from 'react';
import type {
  ChartOptions,
  ChartEvent,
  ActiveElement,
  Chart as ChartJS,
} from 'chart.js';
import {
  Chart,
  registerables,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { styled } from '@mui/material/styles';
import { Card } from '@/features/analysis/components/visualization/common/Card';
import { EmotionalAnalysisData } from '@/types/analysis';

Chart.register(...registerables);

export interface EmotionTimelineProps {
  data: EmotionalAnalysisData;
  height?: string;
  onPointClick?: (character: string, emotion: string, trigger: string) => void;
}

const TimelineContainer = styled('div')({
  width: '100%',
  height: '100%',
  minHeight: '400px',
  position: 'relative',
});

const emotionColors: Record<string, string> = {
  joy: '#4caf50',
  sadness: '#2196f3',
  anger: '#f44336',
  fear: '#9c27b0',
  surprise: '#ff9800',
  disgust: '#795548',
  neutral: '#757575',
};

interface TooltipItem {
  datasetIndex: number;
  dataIndex: number;
  raw: number;
  dataset: {
    label: string;
  };
}

export const EmotionTimeline: React.FC<EmotionTimelineProps> = ({
  data,
  height = '400px',
  onPointClick,
}) => {
  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      title: {
        display: false,
      },
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        titleColor: '#000',
        bodyColor: '#666',
        borderColor: '#ddd',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          title: (items: TooltipItem[]) => {
            const item = items[0];
            return `Time Point ${item.dataIndex + 1}`;
          },
          label: (item: TooltipItem) => {
            const character = data.emotionalArcs[item.datasetIndex].character;
            const emotion = data.emotionalArcs[item.datasetIndex].emotions[item.dataIndex];
            return [
              `Character: ${character}`,
              `Emotion: ${emotion.emotion}`,
              `Intensity: ${emotion.intensity}`,
              `Trigger: ${emotion.trigger}`,
            ];
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 1,
        title: {
          display: true,
          text: 'Emotion Intensity',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Story Timeline',
        },
      },
    },
    onClick: (event: ChartEvent, elements: ActiveElement[], chart: ChartJS) => {
      if (elements.length > 0 && onPointClick) {
        const element = elements[0];
        const character = data.emotionalArcs[element.datasetIndex].character;
        const emotion = data.emotionalArcs[element.datasetIndex].emotions[element.index];
        onPointClick(character, emotion.emotion, emotion.trigger);
      }
    },
  };

  const chartData = {
    labels: data.emotionalArcs[0]?.emotions.map((_, index) => `Point ${index + 1}`),
    datasets: data.emotionalArcs.map((arc) => ({
      label: arc.character,
      data: arc.emotions.map((e) => e.intensity),
      borderColor: emotionColors[arc.emotions[0].emotion.toLowerCase()] || emotionColors.neutral,
      backgroundColor: `${emotionColors[arc.emotions[0].emotion.toLowerCase()] || emotionColors.neutral}33`,
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      fill: true,
      tension: 0.4,
    })),
  };

  return (
    <Card
      title="Emotional Arcs"
      subtitle="Character emotion intensity over time"
      sx={{ height }}
    >
      <TimelineContainer>
        <Line data={chartData} options={options} />
      </TimelineContainer>
    </Card>
  );
}; 
