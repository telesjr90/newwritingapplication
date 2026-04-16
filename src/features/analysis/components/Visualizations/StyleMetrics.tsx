import { Box, useTheme } from '@mui/material';
import {
    Chart,
    ChartData,
    ChartOptions,
    Filler,
    Legend,
    LineElement,
    PointElement,
    RadialLinearScale,
    Tooltip,
} from 'chart.js';
import React from 'react';
import { Radar } from 'react-chartjs-2';
import { StyleMetric } from '@/features/analysis/components/Visualizations/types/analysis';

Chart.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface StyleMetricsProps {
  metrics: StyleMetric[];
  width?: number;
  height?: number;
}

export const StyleMetrics: React.FC<StyleMetricsProps> = ({
  metrics,
  width = 800,
  height = 600,
}) => {
  const theme = useTheme();

  const data: ChartData<'radar'> = {
    labels: metrics.map((metric) => metric.category),
    datasets: [
      {
        label: 'Your Writing',
        data: metrics.map((metric) => metric.value),
        backgroundColor: theme.palette.primary.main + '40',
        borderColor: theme.palette.primary.main,
        borderWidth: 2,
      },
      {
        label: 'Benchmark',
        data: metrics.map((metric) => metric.benchmark),
        backgroundColor: theme.palette.secondary.main + '40',
        borderColor: theme.palette.secondary.main,
        borderWidth: 2,
      },
    ],
  };

  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        ticks: {
          stepSize: 20,
        },
        grid: {
          color: theme.palette.divider,
        },
        angleLines: {
          color: theme.palette.divider,
        },
        pointLabels: {
          font: {
            size: 12,
            weight: 'bold' as const,
          },
        },
      },
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const metric = metrics[context.dataIndex];
            const value = context.dataset.data[context.dataIndex];
            const label = context.dataset.label;
            return [
              `${label}: ${value}`,
              ...metric.details.map((detail) => `- ${detail}`),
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
      <Radar options={options} data={data} />
    </Box>
  );
};
