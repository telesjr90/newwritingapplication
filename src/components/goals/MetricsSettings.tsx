import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { useMetrics } from '@/components/goals/hooks/useMetrics';

export const MetricsSettings: React.FC = () => {
  const { metrics, setTargets } = useMetrics();
  const [targets, setTargetsState] = useState({
    dailyWordCount: metrics.dailyWordCount.target,
    writingTime: metrics.writingTime.target,
    weeklyGoals: metrics.weeklyGoals.total,
  });

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setTargetsState(prev => ({
      ...prev,
      [name]: parseInt(value, 10) || 0,
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setTargets(targets);
  };

  const handleReset = () => {
    setTargetsState({
      dailyWordCount: metrics.dailyWordCount.target,
      writingTime: metrics.writingTime.target,
      weeklyGoals: metrics.weeklyGoals.total,
    });
  };

  return (
    <Card>
      <CardHeader title="Writing Goals" />
      <CardContent>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Daily Targets
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Daily Word Count Target"
                name="dailyWordCount"
                type="number"
                value={targets.dailyWordCount}
                onChange={handleChange}
                inputProps={{ min: 0 }}
                helperText="Target number of words to write each day"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Writing Time Target (minutes)"
                name="writingTime"
                type="number"
                value={targets.writingTime}
                onChange={handleChange}
                inputProps={{ min: 0 }}
                helperText="Target writing time in minutes per day"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Weekly Targets
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Weekly Goals"
                name="weeklyGoals"
                type="number"
                value={targets.weeklyGoals}
                onChange={handleChange}
                inputProps={{ min: 1 }}
                helperText="Number of writing goals to complete each week"
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={
                    targets.dailyWordCount === metrics.dailyWordCount.target &&
                    targets.writingTime === metrics.writingTime.target &&
                    targets.weeklyGoals === metrics.weeklyGoals.total
                  }
                >
                  Save Changes
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={handleReset}
                  disabled={
                    targets.dailyWordCount === metrics.dailyWordCount.target &&
                    targets.writingTime === metrics.writingTime.target &&
                    targets.weeklyGoals === metrics.weeklyGoals.total
                  }
                >
                  Reset
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
};
