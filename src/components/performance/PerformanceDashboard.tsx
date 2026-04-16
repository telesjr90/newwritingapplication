import { Box, Card, LinearProgress, Typography } from '@mui/material';
import { observer } from 'mobx-react-lite';
import React from 'react';
import { PerformanceMonitor } from '@/components/performance/PerformanceMonitor';

interface MetricCardProps {
  label: string;
  value: number;
  target: number;
  unit: string;
  good: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  target,
  unit,
  good,
}) => (
  <Card sx={{ p: 2, m: 1, minWidth: 200 }}>
    <Typography variant="subtitle2" color="textSecondary">
      {label}
    </Typography>
    <Typography variant="h6">
      {value.toFixed(2)} {unit}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
      <LinearProgress
        variant="determinate"
        value={Math.min((value / target) * 100, 100)}
        color={good ? 'success' : 'error'}
        sx={{ flexGrow: 1, mr: 1 }}
      />
      <Typography variant="caption" color="textSecondary">
        Target: {target} {unit}
      </Typography>
    </Box>
  </Card>
);

export const PerformanceDashboard: React.FC = observer(() => {
  const [metrics, setMetrics] = React.useState({
    firstPaint: 0,
    timeToInteractive: 0,
    layoutShift: 0,
    frameRate: 0,
  });

  const handleMetricsUpdate = (newMetrics: typeof metrics) => {
    setMetrics(newMetrics);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Performance Metrics
      </Typography>
      <PerformanceMonitor onMetricsUpdate={handleMetricsUpdate} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
        <MetricCard
          label="First Paint"
          value={metrics.firstPaint}
          target={1500}
          unit="ms"
          good={metrics.firstPaint <= 1500}
        />
        <MetricCard
          label="Time to Interactive"
          value={metrics.timeToInteractive}
          target={3000}
          unit="ms"
          good={metrics.timeToInteractive <= 3000}
        />
        <MetricCard
          label="Cumulative Layout Shift"
          value={metrics.layoutShift}
          target={0.1}
          unit=""
          good={metrics.layoutShift <= 0.1}
        />
        <MetricCard
          label="Frame Rate"
          value={metrics.frameRate}
          target={60}
          unit="fps"
          good={metrics.frameRate >= 60}
        />
      </Box>
      <Typography
        variant="caption"
        color="textSecondary"
        sx={{ mt: 2, display: 'block' }}
      >
        * Metrics are updated in real-time. Target values are based on industry
        standards.
      </Typography>
    </Box>
  );
});

PerformanceDashboard.displayName = 'PerformanceDashboard';
