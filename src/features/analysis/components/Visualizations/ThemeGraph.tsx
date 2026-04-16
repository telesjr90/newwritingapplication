import { Box, useTheme } from '@mui/material';
import {
    Chart,
    ChartData,
    ChartOptions,
    Legend,
    LinearScale,
    PointElement,
    Tooltip,
} from 'chart.js';
import React from 'react';
import { Bubble } from 'react-chartjs-2';
import { ThemeNode } from '@/features/analysis/components/Visualizations/types/analysis';

Chart.register(LinearScale, PointElement, Tooltip, Legend);

interface ThemeGraphProps {
  themes: ThemeNode[];
  width?: number;
  height?: number;
}

export const ThemeGraph: React.FC<ThemeGraphProps> = ({
  themes,
  width = 800,
  height = 600,
}) => {
  const theme = useTheme();

  const data: ChartData<'bubble'> = {
    datasets: [
      {
        label: 'Themes',
        data: themes.map((theme) => ({
          x: Math.random() * 100,
          y: Math.random() * 100,
          r: theme.weight * 20,
        })),
        backgroundColor: themes.map(
          (_, index) =>
            theme.palette.primary.main + Math.floor((index / themes.length) * 80 + 20).toString(16)
        ),
      },
    ],
  };

  const options: ChartOptions<'bubble'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          display: false,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          display: false,
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const themeIndex = context.dataIndex;
            const theme = themes[themeIndex];
            return [
              `Theme: ${theme.name}`,
              `Weight: ${theme.weight.toFixed(2)}`,
              `Related: ${theme.relatedThemes.join(', ')}`,
            ];
          },
        },
      },
    },
  };

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minHeight: height,
        backgroundColor: theme.palette.background.paper,
        borderRadius: 1,
        padding: 2,
      }}
    >
      <Bubble options={options} data={data} />
    </Box>
  );
};
