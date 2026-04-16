import {
    BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Title,
    Tooltip
} from 'chart.js';
import React from 'react';
import { Bar } from 'react-chartjs-2';
import { ChartDataPoint, ChartOptions } from '@/features/analysis/components/visualization/types/visualization';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BasicStatsChartProps {
  data: ChartDataPoint[];
  title: string;
  options?: Partial<ChartOptions>;
}

export const BasicStatsChart: React.FC<BasicStatsChartProps> = ({
  data,
  title,
  options = {},
}) => {
  const { isDarkMode = false, height = 300, width = 600, animate = true } = options;

  const chartData = {
    labels: data.map(d => d.label),
    datasets: [
      {
        data: data.map(d => d.value),
        backgroundColor: data.map(d => d.color || (isDarkMode ? '#4CAF50' : '#2E7D32')),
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
        mode: 'index',
        intersect: false,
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
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};
