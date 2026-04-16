import {
    ArcElement, Chart as ChartJS, Legend, Tooltip
} from 'chart.js';
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { ChartOptions, ThemeFrequencyData } from '@/features/analysis/components/visualization/types/visualization';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ThemeFrequencyChartProps {
  data: ThemeFrequencyData[];
  title: string;
  options?: Partial<ChartOptions>;
}

export const ThemeFrequencyChart: React.FC<ThemeFrequencyChartProps> = ({
  data,
  title,
  options = {},
}) => {
  const { isDarkMode = false, height = 300, width = 600, animate = true } = options;

  const defaultColors = [
    '#4CAF50', '#2196F3', '#FFC107', '#E91E63',
    '#9C27B0', '#FF5722', '#795548', '#607D8B'
  ];

  const chartData = {
    labels: data.map(d => d.theme),
    datasets: [
      {
        data: data.map(d => d.frequency),
        backgroundColor: data.map((d, i) => d.color || defaultColors[i % defaultColors.length]),
        borderColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: animate ? 750 : 0,
    },
    plugins: {
      legend: {
        display: true,
        position: 'right' as const,
        labels: {
          color: isDarkMode ? '#FFFFFF' : '#000000',
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
      title: {
        display: true,
        text: title,
        color: isDarkMode ? '#FFFFFF' : '#000000',
        font: {
          size: 16,
          weight: 'bold',
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: isDarkMode ? '#424242' : '#FFFFFF',
        titleColor: isDarkMode ? '#FFFFFF' : '#000000',
        bodyColor: isDarkMode ? '#FFFFFF' : '#000000',
        borderColor: isDarkMode ? '#757575' : '#E0E0E0',
        borderWidth: 1,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const percentage = ((value / data.reduce((acc, curr) => acc + curr.frequency, 0)) * 100).toFixed(1);
            return `${label}: ${percentage}%`;
          },
        },
      },
    },
  };

  return (
    <div style={{ width, height }}>
      <Doughnut data={chartData} options={chartOptions} />
    </div>
  );
};
