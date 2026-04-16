import { StyleMetrics } from '@hooks/useStyleMetrics';
import { Box, useTheme } from '@mui/material';
import {
    CategoryScale,
    ChartData,
    Chart as ChartJS,
    ChartOptions, Legend, LinearScale, LineElement, PointElement, Title,
    Tooltip
} from 'chart.js';
import React from 'react';
import { Line } from 'react-chartjs-2';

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

interface StyleMetricsChartsProps {
  metrics: StyleMetrics;
}

export const StyleMetricsCharts: React.FC<StyleMetricsChartsProps> = ({ metrics }) => {
  const theme = useTheme();

  const createChartData = (metricName: string, values: number[]): ChartData<'line'> => {
    const labels = Array.from({ length: values.length }, (_, i) => `Section ${i + 1}`);
    return {
      labels,
      datasets: [
        {
          label: metricName,
          data: values,
          borderColor: theme.palette.primary.main,
          backgroundColor: theme.palette.primary.light,
          tension: 0.4,
        },
      ],
    };
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: theme.palette.divider,
        },
      },
      x: {
        grid: {
          color: theme.palette.divider,
        },
      },
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false,
    },
  };

  // Create data for sentence variety chart
  const sentenceVarietyData = {
    labels: ['Simple', 'Compound', 'Complex', 'Compound-Complex'],
    datasets: [{
      label: 'Sentence Types',
      data: [
        metrics.sentenceVariety.types.simple,
        metrics.sentenceVariety.types.compound,
        metrics.sentenceVariety.types.complex,
        metrics.sentenceVariety.types.compoundComplex,
      ],
      backgroundColor: theme.palette.primary.light,
      borderColor: theme.palette.primary.main,
      tension: 0.4,
    }],
  };

  // Create data for pacing chart
  const pacingData = {
    labels: ['Fast', 'Medium', 'Slow'],
    datasets: [{
      label: 'Pacing Distribution',
      data: [
        metrics.pacing.fastPaced * 100,
        metrics.pacing.mediumPaced * 100,
        metrics.pacing.slowPaced * 100,
      ],
      backgroundColor: theme.palette.primary.light,
      borderColor: theme.palette.primary.main,
      tension: 0.4,
    }],
  };

  // Create data for readability scores
  const readabilityData = {
    labels: ['Flesch-Kincaid', 'Gunning Fog', 'Coleman-Liau'],
    datasets: [{
      label: 'Readability Scores',
      data: [
        metrics.readabilityScores.fleschKincaid,
        metrics.readabilityScores.gunningFog,
        metrics.readabilityScores.colemanLiau,
      ],
      backgroundColor: theme.palette.primary.light,
      borderColor: theme.palette.primary.main,
      tension: 0.4,
    }],
  };

  return (
    <Box>
      <Box sx={{ height: 300, mb: 4 }}>
        <Line
          data={sentenceVarietyData}
          options={{
            ...chartOptions,
            plugins: {
              ...chartOptions.plugins,
              title: {
                display: true,
                text: 'Sentence Variety Analysis',
              },
            },
          }}
        />
      </Box>

      <Box sx={{ height: 300, mb: 4 }}>
        <Line
          data={pacingData}
          options={{
            ...chartOptions,
            plugins: {
              ...chartOptions.plugins,
              title: {
                display: true,
                text: 'Pacing Analysis',
              },
            },
            scales: {
              ...chartOptions.scales,
              y: {
                ...chartOptions.scales?.y,
                title: {
                  display: true,
                  text: 'Percentage',
                },
                max: 100,
              },
            },
          }}
        />
      </Box>

      <Box sx={{ height: 300 }}>
        <Line
          data={readabilityData}
          options={{
            ...chartOptions,
            plugins: {
              ...chartOptions.plugins,
              title: {
                display: true,
                text: 'Readability Analysis',
              },
            },
          }}
        />
      </Box>
    </Box>
  );
};
