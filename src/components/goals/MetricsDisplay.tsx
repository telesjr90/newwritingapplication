import {
    Card,
    CardContent,
    CardHeader,
    Grid,
    LinearProgress,
    Typography
} from '@mui/material';
import React from 'react';
import { useMetrics } from '@/components/goals/hooks/useMetrics';

export const MetricsDisplay: React.FC = () => {
  const { metrics } = useMetrics();

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <Card>
      <CardHeader title="Writing Metrics" />
      <CardContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="h6">Word Count</Typography>
            <Typography variant="body1">{metrics.wordCount}</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="h6">Writing Time</Typography>
            <Typography variant="body1">{metrics.writingTime} minutes</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="h6">Daily Goal Progress</Typography>
            <LinearProgress variant="determinate" value={calculateProgress(metrics.goalProgress.dailyWordCount.current, metrics.goalProgress.dailyWordCount.target)} />
            <Typography variant="body2">{metrics.goalProgress.dailyWordCount.current} / {metrics.goalProgress.dailyWordCount.target}</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="h6">Weekly Goals</Typography>
            <Typography variant="body1">{metrics.goalProgress.weeklyGoals.completed} / {metrics.goalProgress.weeklyGoals.total} completed</Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
