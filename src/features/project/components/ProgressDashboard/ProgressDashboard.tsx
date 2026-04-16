import { formatNumber, formatPercent } from '@/utils/format';
import {
  Timer as EffortIcon,
  Flag as MilestoneIcon,
  Book as ReadingIcon,
  Assessment as StatsIcon,
  TrendingUp as TrendIcon,
  Speed as VelocityIcon,
  Edit as WritingIcon,
  ZoomIn as ZoomInIcon,
} from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Typography,
  useTheme,
} from '@mui/material';
import React, { useState } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { useProgressTracking } from '../../hooks/useProgressTracking';
import type { ProgressDashboardProps } from '../../types/progress';
import styles from './ProgressDashboard.module.scss';

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  phases,
  loading,
  error,
  onPhaseClick,
  onMilestoneClick,
  onTaskClick,
  timeRange = 'month',
  showEffort = true,
  showVelocity = true,
  className,
}) => {
  const theme = useTheme();
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);

  const {
    overallProgress,
    heatmapData,
    trendData,
    metrics,
    phaseProgress,
    milestoneProgress,
    taskCompletion,
    velocity,
    effort,
    readingMetrics,
    writingMetrics,
  } = useProgressTracking({
    phases,
    timeRange: selectedTimeRange,
  });

  const handleTimeRangeChange = (event: SelectChangeEvent<string>) => {
    setSelectedTimeRange(event.target.value as 'week' | 'month' | 'quarter' | 'year');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <Typography color="error">{error.message}</Typography>
      </Box>
    );
  }

  return (
    <Box className={`${styles.container} ${className}`}>
      {/* Header with time range selector */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, backgroundColor: 'background.default' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" component="h1">
            Progress Dashboard
          </Typography>
          <Select value={selectedTimeRange} onChange={handleTimeRangeChange} size="small">
            <MenuItem value="week">Last Week</MenuItem>
            <MenuItem value="month">Last Month</MenuItem>
            <MenuItem value="quarter">Last Quarter</MenuItem>
            <MenuItem value="year">Last Year</MenuItem>
          </Select>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Overview Cards */}
        <Grid item xs={12} md={3}>
          <Card elevation={0} sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center">
                <StatsIcon color="primary" />
                <Box ml={1}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Overall Progress
                  </Typography>
                  <Typography variant="h6">{formatPercent(overallProgress)}</Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={overallProgress * 100}
                sx={{ mt: 1, height: 8, borderRadius: 4 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card elevation={0} sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center">
                <MilestoneIcon color="primary" />
                <Box ml={1}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Tasks Completed
                  </Typography>
                  <Typography variant="h6">
                    {taskCompletion.completed}/{taskCompletion.total}
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(taskCompletion.completed / taskCompletion.total) * 100}
                sx={{ mt: 1, height: 8, borderRadius: 4 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {showVelocity && (
          <Grid item xs={12} md={3}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <VelocityIcon color="primary" />
                  <Box ml={1}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Writing Velocity
                    </Typography>
                    <Typography variant="h6">{formatNumber(velocity, 1)} words/day</Typography>
                  </Box>
                </Box>
                <Box mt={1}>
                  <TrendIcon color="success" sx={{ fontSize: 16, mr: 0.5 }} />
                  <Typography variant="caption" color="success.main">
                    +{formatNumber(velocity * 0.1, 1)} from last {selectedTimeRange}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {showEffort && (
          <Grid item xs={12} md={3}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <EffortIcon color="primary" />
                  <Box ml={1}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Writing Time
                    </Typography>
                    <Typography variant="h6">{formatNumber(effort.spent)}h</Typography>
                  </Box>
                </Box>
                <Box mt={1}>
                  <Typography variant="caption" color="text.secondary">
                    {formatNumber(effort.remaining)}h remaining
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={(effort.spent / effort.total) * 100}
                    sx={{ mt: 0.5, height: 4, borderRadius: 2 }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Writing Metrics */}
        <Grid item xs={12} md={6}>
          <Card elevation={0}>
            <CardHeader
              title="Writing Analysis"
              subheader="Text composition metrics"
              avatar={<WritingIcon color="primary" />}
            />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Words
                  </Typography>
                  <Typography variant="h6">{formatNumber(writingMetrics.words)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Sentences
                  </Typography>
                  <Typography variant="h6">{formatNumber(writingMetrics.sentences)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Paragraphs
                  </Typography>
                  <Typography variant="h6">{formatNumber(writingMetrics.paragraphs)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Writing Style
                  </Typography>
                  <Typography variant="h6">{writingMetrics.style}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Reading Metrics */}
        <Grid item xs={12} md={6}>
          <Card elevation={0}>
            <CardHeader
              title="Reading Analysis"
              subheader="Text readability metrics"
              avatar={<ReadingIcon color="primary" />}
            />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Reading Level
                  </Typography>
                  <Typography variant="h6">{readingMetrics.level}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Grade Level
                  </Typography>
                  <Typography variant="h6">Grade {readingMetrics.grade}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Box mt={1}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Readability Score
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={readingMetrics.score}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {readingMetrics.score}% - {readingMetrics.level} level
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Phase Progress */}
        <Grid item xs={12}>
          <Card elevation={0}>
            <CardHeader
              title="Writing Progress"
              subheader="Phase completion status"
              action={
                <IconButton onClick={() => onPhaseClick?.(phases[0].id)}>
                  <ZoomInIcon />
                </IconButton>
              }
            />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                {phases.map(phase => (
                  <Grid item xs={12} sm={6} md={4} key={phase.id}>
                    <Paper
                      elevation={0}
                      className={styles.phaseCard}
                      onClick={() => onPhaseClick?.(phase.id)}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <Typography variant="subtitle1" gutterBottom>
                        {phase.name}
                      </Typography>
                      <Box position="relative" sx={{ my: 2 }}>
                        <CircularProgress
                          variant="determinate"
                          value={phase.progress * 100}
                          size={80}
                          thickness={4}
                        />
                        <Typography
                          variant="body2"
                          position="absolute"
                          top="50%"
                          left="50%"
                          sx={{ transform: 'translate(-50%, -50%)' }}
                        >
                          {formatPercent(phase.progress)}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">
                          {phase.milestones.length} milestone
                          {phase.milestones.length !== 1 ? 's' : ''}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Activity Heatmap */}
        <Grid item xs={12}>
          <Card elevation={0}>
            <CardHeader title="Writing Activity" subheader="Daily writing progress" />
            <Divider />
            <CardContent>
              <Box className={styles.heatmap}>
                <CalendarHeatmap
                  values={heatmapData}
                  classForValue={value => {
                    if (!value) {
                      return 'color-empty';
                    }
                    const intensity = Math.min(4, Math.floor(value.value));
                    return `color-scale-${intensity}`;
                  }}
                  tooltipDataAttrs={(value: any) => ({
                    'data-tip': value.date
                      ? `${value.date}: ${value.details.completed} completed, ${value.details.in_progress} in progress`
                      : 'No activity',
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Trend Analysis */}
        <Grid item xs={12}>
          <Card elevation={0}>
            <CardHeader
              title="Progress Trends"
              subheader="Writing velocity and progress over time"
            />
            <Divider />
            <CardContent>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={date => new Date(date).toLocaleDateString()}
                      stroke={theme.palette.text.secondary}
                    />
                    <YAxis
                      yAxisId="progress"
                      domain={[0, 100]}
                      stroke={theme.palette.text.secondary}
                    />
                    <YAxis
                      yAxisId="velocity"
                      orientation="right"
                      stroke={theme.palette.text.secondary}
                    />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                      }}
                    />
                    <Line
                      yAxisId="progress"
                      type="monotone"
                      dataKey="progress"
                      name="Progress"
                      stroke={theme.palette.primary.main}
                      dot={false}
                    />
                    <Line
                      yAxisId="velocity"
                      type="monotone"
                      dataKey="velocity"
                      name="Velocity"
                      stroke={theme.palette.secondary.main}
                      dot={false}
                    />
                    {showEffort && (
                      <Line
                        yAxisId="velocity"
                        type="monotone"
                        dataKey="effort"
                        name="Writing Time"
                        stroke={theme.palette.error.main}
                        dot={false}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
