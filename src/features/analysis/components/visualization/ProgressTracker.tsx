import {
    CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Title,
    Tooltip
} from 'chart.js';
import React from 'react';
import { Line } from 'react-chartjs-2';
import { ChartDataPoint, ChartOptions } from '@/features/analysis/components/visualization/types/visualization';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ProgressTrackerProps {
  data: ChartDataPoint[];
  title: string;
  options?: Partial<ChartOptions>;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  data,
  title,
  options = {},
}) => {
  const { isDarkMode = false, height = 300, width = 600, animate = true } = options;

  const chartData = {
    labels: data.map(d => d.label),
    datasets: [
      {
        label: 'Progress',
        data: data.map(d => d.value),
        fill: true,
        backgroundColor: isDarkMode
          ? 'rgba(76, 175, 80, 0.2)'
          : 'rgba(46, 125, 50, 0.2)',
        borderColor: isDarkMode ? '#4CAF50' : '#2E7D32',
        borderWidth: 2,
        tension: 0.4,
        pointBackgroundColor: isDarkMode ? '#4CAF50' : '#2E7D32',
        pointBorderColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
        pointHoverBackgroundColor: isDarkMode ? '#FFFFFF' : '#000000',
        pointHoverBorderColor: isDarkMode ? '#4CAF50' : '#2E7D32',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: animate ? 750 : 0,
    },
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: false,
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
      x: {
        grid: {
          color: isDarkMode ? '#424242' : '#E0E0E0',
        },
        ticks: {
          color: isDarkMode ? '#FFFFFF' : '#000000',
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: isDarkMode ? '#424242' : '#E0E0E0',
        },
        ticks: {
          color: isDarkMode ? '#FFFFFF' : '#000000',
        },
      },
    },
  };

  return (
    <div style={{ width, height }}>
      <Line data={chartData} options={chartOptions} />
    </div>
  );
};
