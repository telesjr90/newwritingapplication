import {
  Box,
  Grid,
  LinearProgress,
  Paper,
  Typography,
  useTheme,
} from '@mui/material';
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import React from 'react';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface PacingMetricsProps {
  metrics: {
    averageTempo: number;
    averageTension: number;
    peakChapter: number;
    resolution: number;
  };
  pacing: {
    byChapter: {
      chapter: number;
      tempo: number;
      tension: number;
      events: number;
    }[];
  };
}

const PacingMetrics: React.FC<PacingMetricsProps> = ({ metrics, pacing }) => {
  const theme = useTheme();

  const chartData = {
    labels: pacing.byChapter.map(p => `Chapter ${p.chapter}`),
    datasets: [
      {
        label: 'Tempo',
        data: pacing.byChapter.map(p => p.tempo),
        borderColor: theme.palette.primary.main,
        backgroundColor: theme.palette.primary.light,
        tension: 0.4,
      },
      {
        label: 'Tension',
        data: pacing.byChapter.map(p => p.tension),
        borderColor: theme.palette.secondary.main,
        backgroundColor: theme.palette.secondary.light,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Pacing Analysis by Chapter',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 1,
      },
    },
  };

  return (
    <Box p={2} data-testid="pacing-metrics">
      <Typography variant="h6" gutterBottom>
        Pacing Analysis
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Average Tempo: {metrics.averageTempo.toFixed(2)}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={metrics.averageTempo * 100}
              color="primary"
              sx={{ mb: 2 }}
            />

            <Typography variant="subtitle2" gutterBottom>
              Average Tension: {metrics.averageTension.toFixed(2)}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={metrics.averageTension * 100}
              color="secondary"
              sx={{ mb: 2 }}
            />

            <Typography variant="subtitle2" gutterBottom>
              Peak Chapter: {metrics.peakChapter}
            </Typography>

            <Typography variant="subtitle2" gutterBottom>
              Resolution: {metrics.resolution.toFixed(2)}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={metrics.resolution * 100}
              color="success"
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Line data={chartData} options={chartOptions} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PacingMetrics;
