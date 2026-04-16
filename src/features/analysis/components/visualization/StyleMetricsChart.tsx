import { Box, useTheme as useMuiTheme } from '@mui/material';
import {
    Chart as ChartJS, Filler, Legend, LineElement, PointElement, RadialLinearScale, Tooltip
} from 'chart.js';
import React from 'react';
import { Radar } from 'react-chartjs-2';
import { useChartData } from '@/features/analysis/components/visualization/hooks/useChartData';
import { StyleMetric } from '@/features/analysis/components/visualization/types/visualization';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface StyleMetricsChartProps {
  data: StyleMetric[];
  title?: string;
  height?: number;
}

export const StyleMetricsChart: React.FC<StyleMetricsChartProps> = ({
  data,
  title = 'Writing Style Metrics',
  height = 400
}) => {
  const muiTheme = useMuiTheme();
  const { chartData, chartOptions } = useChartData(data, 'style');

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: muiTheme.palette.text.primary
        }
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
        borderWidth: 1
      }
    },
    scales: {
      r: {
        angleLines: {
          color: muiTheme.palette.divider
        },
        grid: {
          color: muiTheme.palette.divider
        },
        pointLabels: {
          color: muiTheme.palette.text.primary
        },
        ticks: {
          color: muiTheme.palette.text.secondary,
          backdropColor: 'transparent'
        }
      }
    }
  };

  const radarData = {
    labels: chartData.map(d => d.label),
    datasets: [
      {
        label: 'Current',
        data: chartData.map(d => d.value),
        backgroundColor: `${muiTheme.palette.primary.main}40`,
        borderColor: muiTheme.palette.primary.main,
        borderWidth: 2,
        pointBackgroundColor: muiTheme.palette.primary.main
      },
      {
        label: 'Benchmark',
        data: chartData.map(d => d.benchmark || 0),
        backgroundColor: `${muiTheme.palette.secondary.main}40`,
        borderColor: muiTheme.palette.secondary.main,
        borderWidth: 2,
        pointBackgroundColor: muiTheme.palette.secondary.main
      }
    ]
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
      <Radar options={options} data={radarData} />
    </Box>
  );
};
