import type { ProjectStatistics, ProjectType } from '@/features/project/types';
import { formatNumber, formatPercent } from '@/utils/format';
import {
  Category as GenreIcon,
  Speed as ProgressIcon,
  Assessment as StatsIcon,
  Schedule as TimeIcon,
  Book as TypeIcon,
  TextFields as WordIcon,
} from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import styles from './ProjectStats.module.scss';

interface ProjectStatsProps {
  statistics: ProjectStatistics;
  selectedCount: number;
  customMetrics?: Array<{
    label: string;
    value: number;
    format?: 'number' | 'percent' | 'wordCount';
    icon?: React.ReactNode;
  }>;
}

const PROJECT_TYPE_COLORS: Record<ProjectType, string> = {
  novel: '#4dabf5',
  short_story: '#66bb6a',
  screenplay: '#ffa726',
  poetry: '#f48fb1',
  non_fiction: '#ba68c8',
  other: '#90a4ae',
};

const GENRE_COLORS = [
  '#5c6bc0',
  '#42a5f5',
  '#29b6f6',
  '#26c6da',
  '#26a69a',
  '#66bb6a',
  '#9ccc65',
  '#d4e157',
];

export const ProjectStats: React.FC<ProjectStatsProps> = ({
  statistics,
  selectedCount,
  customMetrics = [],
}) => {
  const theme = useTheme();

  // Prepare data for charts
  const typeData = Object.entries(statistics.byType).map(([type, count]) => ({
    name: type,
    value: count,
    color: PROJECT_TYPE_COLORS[type as ProjectType] || '#757575',
  }));

  const genreData = Object.entries(statistics.byGenre)
    .map(([genre, count], index) => ({
      name: genre,
      value: count,
      color: GENRE_COLORS[index % GENRE_COLORS.length],
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8); // Show top 8 genres

  const wordCountData = [
    {
      name: 'Average',
      value: statistics.totalWordCount / statistics.total,
      color: theme.palette.primary.main,
    },
    {
      name: 'Target',
      value:
        Object.values(statistics.byType).reduce((acc, count) => acc + count * 50000, 0) /
        statistics.total,
      color: theme.palette.secondary.main,
    },
  ];

  return (
    <Box className={styles.statsContainer}>
      {/* Overview Cards */}
      <Grid container spacing={2} className={styles.overviewCards}>
        <Grid item xs={6} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <StatsIcon color="primary" />
                <Box ml={1}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Total Projects
                  </Typography>
                  <Typography variant="h6">{statistics.total}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={6} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <WordIcon color="primary" />
                <Box ml={1}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Total Words
                  </Typography>
                  <Typography variant="h6">{formatNumber(statistics.totalWordCount)}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={6} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <ProgressIcon color="primary" />
                <Box ml={1}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Average Progress
                  </Typography>
                  <Typography variant="h6">{formatPercent(statistics.averageProgress)}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Project Types Distribution */}
      <Card className={styles.chartCard}>
        <CardHeader title="Project Types" subheader="Distribution by type" avatar={<TypeIcon />} />
        <Divider />
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={typeData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, value }) => `${name} (${value})`}
                labelStyle={{ fill: theme.palette.text.primary }}
              >
                {typeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: '4px',
                }}
                labelStyle={{ color: theme.palette.text.primary }}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Genre Distribution */}
      <Card className={styles.chartCard}>
        <CardHeader title="Top Genres" subheader="Most used genres" avatar={<GenreIcon />} />
        <Divider />
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={genreData}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
              <XAxis
                dataKey="name"
                tick={{ fill: theme.palette.text.primary }}
                axisLine={{ stroke: theme.palette.divider }}
              />
              <YAxis
                tick={{ fill: theme.palette.text.primary }}
                axisLine={{ stroke: theme.palette.divider }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: '4px',
                }}
                labelStyle={{ color: theme.palette.text.primary }}
              />
              <Bar dataKey="value">
                {genreData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Word Count Metrics */}
      <Card className={styles.chartCard}>
        <CardHeader
          title="Word Count Metrics"
          subheader="Average and target word counts"
          avatar={<WordIcon />}
        />
        <Divider />
        <CardContent>
          <List>
            <ListItem>
              <ListItemIcon>
                <WordIcon />
              </ListItemIcon>
              <ListItemText
                primary="Total Word Count"
                secondary={formatNumber(statistics.totalWordCount)}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <TimeIcon />
              </ListItemIcon>
              <ListItemText
                primary="Average Words per Project"
                secondary={formatNumber(statistics.totalWordCount / statistics.total)}
              />
            </ListItem>
          </List>
          <ResponsiveContainer width="100%" height={100}>
            <BarChart data={wordCountData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" />
              <Tooltip />
              <Bar dataKey="value">
                {wordCountData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Progress Tracking */}
      <Card className={styles.chartCard}>
        <CardHeader
          title="Progress Overview"
          subheader="Project completion status"
          avatar={<ProgressIcon />}
        />
        <Divider />
        <CardContent>
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Overall Progress
            </Typography>
            <LinearProgress
              variant="determinate"
              value={statistics.averageProgress * 100}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: theme.palette.grey[200],
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  backgroundColor: theme.palette.primary.main,
                },
              }}
            />
            <Typography variant="caption" color="textSecondary">
              {formatPercent(statistics.averageProgress)} Complete
            </Typography>
          </Box>

          <List>
            {Object.entries(statistics.byStatus).map(([status, count]) => (
              <ListItem key={status}>
                <ListItemText
                  primary={status.replace('_', ' ').toUpperCase()}
                  secondary={`${count} projects`}
                />
                <Typography variant="body2" color="textSecondary">
                  {formatPercent(count / statistics.total)}
                </Typography>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Custom Metrics */}
      {customMetrics.length > 0 && (
        <Card className={styles.chartCard}>
          <CardHeader title="Custom Metrics" />
          <Divider />
          <CardContent>
            <List>
              {customMetrics.map((metric, index) => (
                <ListItem key={index}>
                  {metric.icon && <ListItemIcon>{metric.icon}</ListItemIcon>}
                  <ListItemText
                    primary={metric.label}
                    secondary={
                      metric.format === 'percent'
                        ? formatPercent(metric.value)
                        : metric.format === 'wordCount'
                        ? formatNumber(metric.value)
                        : metric.value
                    }
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {selectedCount > 0 && (
        <Typography variant="subtitle2" color="textSecondary" align="center" sx={{ mt: 2 }}>
          {selectedCount} projects selected
        </Typography>
      )}
    </Box>
  );
};
