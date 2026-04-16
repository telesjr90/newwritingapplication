import { Box, useTheme as useMuiTheme } from '@mui/material';
import {
    Chart as ChartJS, Legend, LinearScale,
    PointElement,
    Tooltip
} from 'chart.js';
import React from 'react';
import { Bubble } from 'react-chartjs-2';
import { useChartData } from '@/features/analysis/components/visualization/hooks/useChartData';
import { CharacterInteractionData } from '@/features/analysis/components/visualization/types/visualization';

ChartJS.register(
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

interface CharacterInteractionChartProps {
  data: CharacterInteractionData[];
  title?: string;
  height?: number;
}

export const CharacterInteractionChart: React.FC<CharacterInteractionChartProps> = ({
  data,
  title = 'Character Interactions',
  height = 400
}) => {
  const muiTheme = useMuiTheme();
  const { chartData, chartOptions } = useChartData(data, 'interaction');

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: title,
        color: muiTheme.palette.text.primary
      },
      tooltip: {
        backgroundColor: muiTheme.palette.background.paper,
        titleColor: muiTheme.palette.text.primary,
        bodyColor: muiTheme.palette.text.secondary,
        borderColor: muiTheme.palette.divider,
        borderWidth: 1,
        callbacks: {
          label: (context: any) => {
            const label = chartData[context.dataIndex].label;
            const value = context.raw.r;
            return `${label}: ${value} interactions`;
          }
        }
      }
    },
    scales: {
      x: {
        min: -100,
        max: 100,
        grid: {
          color: muiTheme.palette.divider
        },
        ticks: {
          display: false
        }
      },
      y: {
        min: -100,
        max: 100,
        grid: {
          color: muiTheme.palette.divider
        },
        ticks: {
          display: false
        }
      }
    }
  };

  // Convert interaction data to bubble chart format
  const bubbleData = {
    datasets: [{
      data: chartData.map((d, i) => ({
        x: Math.cos(i * (2 * Math.PI / chartData.length)) * 80,
        y: Math.sin(i * (2 * Math.PI / chartData.length)) * 80,
        r: d.value * 5 // Scale the radius based on interaction weight
      })),
      backgroundColor: chartData.map(d => d.color),
      borderColor: chartData.map(d => d.color),
      borderWidth: 1
    }]
  };

  return (
    <Box
      sx={{
        height,
        width: '100%',
        bgcolor: 'background.paper',
        p: 2,
        borderRadius: 1,
        boxShadow: 1
      }}
    >
      <Bubble options={options} data={bubbleData} />
    </Box>
  );
};
