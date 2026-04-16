import { Box, Card, Grid, LinearProgress, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import React from 'react';
import { Line } from 'react-chartjs-2';
import { GoalMetrics } from '@/components/goals/types/progress';

interface ProgressTrackerProps {
  metrics: GoalMetrics;
  onMetricUpdate?: (metricType: keyof GoalMetrics, value: number) => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  metrics,
  onMetricUpdate,
}) => {
  const theme = useTheme();

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Daily Word Count',
        data: [
          metrics.dailyWordCount.current,
          // Historical data would be populated here
          0,
          0,
          0,
          0,
          0,
          0,
        ],
        borderColor: theme.palette.primary.main,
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
        text: 'Writing Progress',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const calculateProgress = (current: number, target: number): number => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Grid container spacing={3}>
        {/* Daily Word Count */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Daily Word Count
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {metrics.dailyWordCount.current} / {metrics.dailyWordCount.target}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={calculateProgress(
                metrics.dailyWordCount.current,
                metrics.dailyWordCount.target
              )}
              sx={{ mt: 1, mb: 2 }}
            />
          </Card>
        </Grid>

        {/* Chapter Progress */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Chapter Progress
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {metrics.chapterProgress.current} /{' '}
              {metrics.chapterProgress.total}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={calculateProgress(
                metrics.chapterProgress.current,
                metrics.chapterProgress.total
              )}
              sx={{ mt: 1, mb: 2 }}
            />
          </Card>
        </Grid>

        {/* Writing Time */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Writing Time
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {metrics.writingTime.minutes} / {metrics.writingTime.target}{' '}
              minutes
            </Typography>
            <LinearProgress
              variant="determinate"
              value={calculateProgress(
                metrics.writingTime.minutes,
                metrics.writingTime.target
              )}
              sx={{ mt: 1, mb: 2 }}
            />
          </Card>
        </Grid>

        {/* Weekly Goals */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Weekly Goals
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {metrics.weeklyGoals.completed} / {metrics.weeklyGoals.total}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={calculateProgress(
                metrics.weeklyGoals.completed,
                metrics.weeklyGoals.total
              )}
              sx={{ mt: 1, mb: 2 }}
            />
          </Card>
        </Grid>

        {/* Progress Chart */}
        <Grid item xs={12}>
          <Card sx={{ p: 2 }}>
            <Line data={chartData} options={chartOptions} />
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
