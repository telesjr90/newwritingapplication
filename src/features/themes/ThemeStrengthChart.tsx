import { Box } from '@mui/material';
import {
    CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Title,
    Tooltip
} from 'chart.js';
import React from 'react';
import { Line } from 'react-chartjs-2';
import { Theme } from '@/features/analysis/components/types/analysis';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ThemeStrengthChartProps {
  themes: Theme[];
}

export const ThemeStrengthChart: React.FC<ThemeStrengthChartProps> = ({ themes }) => {
  const chartData = {
    labels: themes[0]?.timeline.map((_, index) => `Chapter ${index + 1}`) || [],
    datasets: themes.map((theme) => ({
      label: theme.name,
      data: theme.timeline,
      borderColor: theme.color || '#' + Math.floor(Math.random()*16777215).toString(16),
      backgroundColor: 'transparent',
      tension: 0.4,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 1,
        title: {
          display: true,
          text: 'Theme Strength',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Story Progress',
        },
      },
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false,
    },
  };

  return (
    <Box sx={{ height: 400, width: '100%' }}>
      <Line data={chartData} options={options} />
    </Box>
  );
};
