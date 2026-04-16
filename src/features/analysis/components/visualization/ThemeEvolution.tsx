import { Box } from '@mui/material';
import {
    CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Title,
    Tooltip
} from 'chart.js';
import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { Visualization, VisualizationData } from '@/features/analysis/components/visualization/Visualization';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ThemeDataPoint {
  position: number; // 0-100 representing position in story
  strength: number; // 0-100 representing theme strength
}

interface Theme {
  id: string;
  name: string;
  color: string;
  dataPoints: ThemeDataPoint[];
}

interface ThemeEvolutionData extends VisualizationData {
  data: {
    themes: Theme[];
    segments: number; // Number of segments to divide the story into
  };
}

interface ThemeEvolutionProps {
  data: ThemeEvolutionData;
  isLoading?: boolean;
  error?: string;
}

export const ThemeEvolution: React.FC<ThemeEvolutionProps> = ({
  data,
  isLoading = false,
  error,
}) => {
  const chartData = useMemo(() => {
    const labels = Array.from(
      { length: data.data.segments },
      (_, i) => `${Math.round((i / (data.data.segments - 1)) * 100)}%`
    );

    return {
      labels,
      datasets: data.data.themes.map((theme) => ({
        label: theme.name,
        data: theme.dataPoints.map((point) => point.strength),
        borderColor: theme.color,
        backgroundColor: `${theme.color}33`,
        tension: 0.4,
        fill: true,
      })),
    };
  }, [data]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            return `${label}: ${value}% strength`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Theme Strength (%)',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Story Progress',
        },
      },
    },
  };

  return (
    <Visualization
      data={data}
      type="theme-evolution"
      title="Theme Evolution Analysis"
      description="Visualization of how different themes develop and interact throughout the story"
      isLoading={isLoading}
      error={error}
    >
      <Box
        sx={{
          height: 400,
          width: '100%',
          p: 2,
        }}
      >
        <Line data={chartData} options={options} />
      </Box>
    </Visualization>
  );
};

export default ThemeEvolution;
