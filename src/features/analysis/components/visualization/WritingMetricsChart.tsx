import {
    Chart as ChartJS, Filler, Legend, LineElement, PointElement, RadialLinearScale, Tooltip
} from 'chart.js';
import React from 'react';
import { Radar } from 'react-chartjs-2';
import { ChartOptions, StyleMetric } from '@/features/analysis/components/visualization/types/visualization';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface WritingMetricsChartProps {
  data: StyleMetric[];
  title: string;
  options?: Partial<ChartOptions>;
}

export const WritingMetricsChart: React.FC<WritingMetricsChartProps> = ({
  data,
  title,
  options = {},
}) => {
  const { isDarkMode = false, height = 400, width = 600, animate = true } = options;

  const chartData = {
    labels: data.map(d => d.category),
    datasets: [
      {
        label: 'Current',
        data: data.map(d => d.value),
        backgroundColor: isDarkMode ? 'rgba(76, 175, 80, 0.2)' : 'rgba(46, 125, 50, 0.2)',
        borderColor: isDarkMode ? '#4CAF50' : '#2E7D32',
        borderWidth: 2,
        pointBackgroundColor: isDarkMode ? '#4CAF50' : '#2E7D32',
        pointBorderColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
        pointHoverBackgroundColor: isDarkMode ? '#FFFFFF' : '#000000',
        pointHoverBorderColor: isDarkMode ? '#4CAF50' : '#2E7D32',
      },
      {
        label: 'Benchmark',
        data: data.map(d => d.benchmark || 0),
        backgroundColor: 'rgba(33, 150, 243, 0.2)',
        borderColor: '#2196F3',
        borderWidth: 2,
        pointBackgroundColor: '#2196F3',
        pointBorderColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
        pointHoverBackgroundColor: isDarkMode ? '#FFFFFF' : '#000000',
        pointHoverBorderColor: '#2196F3',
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
        position: 'top' as const,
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
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        grid: {
          color: isDarkMode ? '#424242' : '#E0E0E0',
        },
        angleLines: {
          color: isDarkMode ? '#424242' : '#E0E0E0',
        },
        pointLabels: {
          color: isDarkMode ? '#FFFFFF' : '#000000',
          font: {
            size: 12,
          },
        },
        ticks: {
          color: isDarkMode ? '#FFFFFF' : '#000000',
          backdropColor: 'transparent',
        },
      },
    },
  };

  return (
    <div style={{ width, height }}>
      <Radar data={chartData} options={chartOptions} />
    </div>
  );
};
