import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  LinearProgress,
  Typography,
} from '@mui/material';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useProgressStore } from './store';
import { WritingGoal, WritingSession } from './types';

interface DailyWordCount {
  date: string;
  count: number;
}

const formatDate = (date: Date): string =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));

export const ProgressDashboard: React.FC = () => {
  const { metrics, goals, sessions } = useProgressStore();

  const activeGoals = Object.values(goals).filter(
    (g): g is WritingGoal => !g.completed
  );
  const recentSessions = Object.values(sessions)
    .filter((s): s is WritingSession => !s.endTime)
    .slice(-5);

  const wordCountData: DailyWordCount[] = metrics.dailyWordCount.history.map(
    h => ({
      date: formatDate(h.date),
      count: h.count,
    })
  );

  return (
    <Grid container spacing={3}>
      {/* Daily Progress */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Daily Progress" />
          <CardContent>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Word Count: {metrics.dailyWordCount.current} /{' '}
                {metrics.dailyWordCount.target}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={
                  (metrics.dailyWordCount.current /
                    metrics.dailyWordCount.target) *
                  100
                }
                sx={{ height: 10, borderRadius: 5 }}
              />
            </Box>

            <Box sx={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={wordCountData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#8884d8"
                    fill="#8884d8"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Weekly Goals */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Weekly Progress" />
          <CardContent>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Goals Completed: {metrics.weeklyProgress.completedGoals} /{' '}
                {metrics.weeklyProgress.totalGoals}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={
                  (metrics.weeklyProgress.completedGoals /
                    metrics.weeklyProgress.totalGoals) *
                  100
                }
                sx={{ height: 10, borderRadius: 5 }}
              />
            </Box>

            <Typography variant="subtitle1" gutterBottom>
              Total Words: {metrics.weeklyProgress.current} /{' '}
              {metrics.weeklyProgress.target}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Focus Time */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Focus Time" />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Typography variant="h6">
                  {Math.round(metrics.focusTime.daily / 60)} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Today
                </Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="h6">
                  {Math.round(metrics.focusTime.weekly / 60)} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This Week
                </Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="h6">
                  {Math.round(metrics.focusTime.average / 60)} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Average
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Writing Consistency */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Writing Consistency" />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Typography variant="h6">
                  {metrics.consistency.streakDays}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Day Streak
                </Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="h6">
                  {metrics.consistency.daysActive}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Days Active
                </Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="h6">
                  {Math.round(
                    (metrics.consistency.daysActive /
                      metrics.consistency.totalDays) *
                      100
                  )}
                  %
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Consistency
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Active Goals */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Active Goals" />
          <CardContent>
            <Grid container spacing={2}>
              {activeGoals.map(goal => (
                <Grid item xs={12} key={goal.id}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      {goal.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      {goal.description}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={goal.progress}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 0.5, display: 'block' }}
                    >
                      Due: {formatDate(goal.deadline)}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};
