import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
} from '@mui/material';
import React, { useMemo } from 'react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMetrics } from '@/components/goals/hooks/useMetrics';

interface DailyMetric {
  date: string;
  wordCount: number;
  writingTime: number;
  goalsCompleted: number;
}

const generateMockHistory = (days: number): DailyMetric[] => {
  const history: DailyMetric[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    history.push({
      date: date.toISOString().split('T')[0],
      wordCount: Math.floor(Math.random() * 2000),
      writingTime: Math.floor(Math.random() * 120),
      goalsCompleted: Math.floor(Math.random() * 3),
    });
  }

  return history;
};

export const MetricsHistory: React.FC = () => {
  const { metrics } = useMetrics();
  const history = useMemo(() => generateMockHistory(7), []); // Last 7 days

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(undefined, {
      weekday: 'short',
    });
  };

  return (
    <Card>
      <CardHeader title="Writing History" />
      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom>
              Word Count History
            </Typography>
            <Box sx={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    interval={0}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => [
                      `${value} words`,
                      'Word Count',
                    ]}
                    labelFormatter={(label: string) =>
                      new Date(label).toLocaleDateString()
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="wordCount"
                    stroke="#8884d8"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom>
              Writing Time History
            </Typography>
            <Box sx={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    interval={0}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => [
                      `${value} minutes`,
                      'Writing Time',
                    ]}
                    labelFormatter={(label: string) =>
                      new Date(label).toLocaleDateString()
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="writingTime"
                    stroke="#82ca9d"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom>
              Goals Completed History
            </Typography>
            <Box sx={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    interval={0}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => [
                      `${value} goals`,
                      'Goals Completed',
                    ]}
                    labelFormatter={(label: string) =>
                      new Date(label).toLocaleDateString()
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="goalsCompleted"
                    stroke="#ffc658"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
