import {
    Box,
    Card,
    CardContent,
    Grid,
    LinearProgress,
    Typography
} from '@mui/material';
import React, { useMemo } from 'react';

export interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  category: 'speed' | 'memory' | 'cpu' | 'other';
}

export interface ProgressDashboardProps {
  metrics: PerformanceMetric[];
  title?: string;
  description?: string;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  metrics,
  title = 'Performance Dashboard',
  description = 'Real-time performance metrics and targets',
}) => {
  // Memoize metrics by category
  const categorizedMetrics = useMemo(() => {
    return metrics.reduce((acc, metric) => {
      if (!acc[metric.category]) {
        acc[metric.category] = [];
      }
      acc[metric.category].push(metric);
      return acc;
    }, {} as Record<string, PerformanceMetric[]>);
  }, [metrics]);

  // Calculate overall performance score
  const overallScore = useMemo(() => {
    if (metrics.length === 0) {return 0;}

    const scores = metrics.map(metric =>
      Math.min(100, (metric.value / metric.target) * 100)
    );
    return scores.reduce((a, b) => a + b) / scores.length;
  }, [metrics]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'speed':
        return 'primary.main';
      case 'memory':
        return 'success.main';
      case 'cpu':
        return 'warning.main';
      default:
        return 'info.main';
    }
  };

  const roundedScore = Math.round(overallScore);

  return (
    <Card role="region" aria-label="Performance Metrics Dashboard">
      <CardContent>
        <Typography variant="h6" component="h1" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {description}
        </Typography>

        <Box sx={{ mb: 3 }} role="region" aria-label="Overall Performance">
          <Typography variant="subtitle2" component="h2" gutterBottom>
            Overall Performance: {roundedScore}%
          </Typography>
          <LinearProgress
            variant="determinate"
            value={overallScore}
            sx={{ height: 8, borderRadius: 4 }}
            aria-label="Overall Performance"
            aria-valuenow={roundedScore}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </Box>

        <Grid container spacing={3} role="list">
          {Object.entries(categorizedMetrics).map(([category, items]) => (
            <Grid item xs={12} md={6} key={category} role="listitem">
              <Box
                sx={{
                  p: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                }}
                role="region"
                aria-label={`${category} Metrics`}
              >
                <Typography
                  variant="subtitle2"
                  component="h2"
                  sx={{ color: getCategoryColor(category), mb: 2 }}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Typography>
                {items.map((metric) => {
                  const value = Math.min(100, (metric.value / metric.target) * 100);
                  const valueText = `${metric.value}/${metric.target} ${metric.unit}`;
                  return (
                    <Box key={metric.id} sx={{ mb: 2 }} role="region" aria-label={metric.name}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          mb: 0.5,
                        }}
                      >
                        <Typography variant="body2" component="h3">
                          {metric.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          aria-label={`${metric.name}: ${valueText}`}
                        >
                          {valueText}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={value}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: 'action.hover',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: getCategoryColor(category),
                          },
                        }}
                        aria-label={metric.name}
                        aria-valuenow={Math.round(value)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default React.memo(ProgressDashboard);
