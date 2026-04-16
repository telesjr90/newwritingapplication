import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
  Box,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import {
  CategoryScale,
  ChartData,
  Chart as ChartJS,
  ChartOptions,
  Tooltip as ChartTooltip,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
} from 'chart.js';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend
);

export interface MetricData {
  value: number;
  timestamp: string;
}

export interface TrendData {
  data: MetricData[];
  periodComparison: {
    previousValue: number;
    currentValue: number;
    percentageChange: number;
    period: 'day' | 'week' | 'month' | 'year';
  };
}

export interface CustomMetric {
  key: string;
  label: string;
  format: (value: number) => string;
  color: string;
  icon?: React.ReactNode;
}

export interface StatsCardProps {
  title: string;
  value: number | string;
  metric?: CustomMetric;
  trend?: TrendData;
  icon?: React.ReactNode;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
  onRefresh?: () => void;
  tooltipContent?: string;
  customMetrics?: Array<{
    label: string;
    value: number;
    format?: (value: number) => string;
    color?: string;
  }>;
}

const defaultMetric: CustomMetric = {
  key: 'default',
  label: 'Value',
  format: (value: number) => value.toString(),
  color: '#2196f3',
};

const defaultChartOptions: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleColor: 'rgba(255, 255, 255, 0.8)',
      bodyColor: 'rgba(255, 255, 255, 0.8)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1,
    },
  },
  scales: {
    x: {
      display: false,
    },
    y: {
      display: false,
      beginAtZero: true,
    },
  },
  elements: {
    line: {
      tension: 0.4,
    },
    point: {
      radius: 0,
    },
  },
  interaction: {
    intersect: false,
    mode: 'index',
  },
};

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  metric = defaultMetric,
  trend,
  icon,
  isLoading,
  error,
  className = '',
  onRefresh,
  tooltipContent,
  customMetrics,
}) => {
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();

  // Prepare chart data
  const chartData: ChartData<'line'> | undefined = useMemo(() => {
    if (!trend?.data) {
      return undefined;
    }

    const labels = trend.data.map(d => format(new Date(d.timestamp), 'MMM d'));
    const values = trend.data.map(d => d.value);

    return {
      labels,
      datasets: [
        {
          label: title,
          data: values,
          borderColor: metric.color,
          backgroundColor: `${metric.color}20`,
          fill: true,
        },
      ],
    };
  }, [trend?.data, title, metric.color]);

  // Format trend percentage
  const trendPercentage = trend?.periodComparison.percentageChange ?? 0;
  const trendDirection = trendPercentage >= 0 ? 'up' : 'down';
  const trendColor =
    trendDirection === 'up' ? theme.palette.success.main : theme.palette.error.main;

  return (
    <Card
      component={motion.div}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={className}
      sx={{
        position: 'relative',
        overflow: 'visible',
        minWidth: 240,
        bgcolor: 'background.paper',
        '&:hover': {
          boxShadow: theme.shadows[8],
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 2 }}>
          {icon && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 48,
                height: 48,
                borderRadius: '50%',
                bgcolor: `${metric.color}15`,
                color: metric.color,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                mb: 1,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                lineHeight: 1,
              }}
            >
              {typeof value === 'number' ? metric.format(value) : value}
            </Typography>
          </Box>
        </Box>

        {tooltipContent && (
          <Tooltip title={tooltipContent} arrow placement="top">
            <IconButton size="small" sx={{ color: 'text.secondary', opacity: 0.7 }}>
              <InfoOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {trend && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: trendColor,
                  fontWeight: 600,
                }}
              >
                {trendPercentage >= 0 ? '+' : ''}
                {trendPercentage.toFixed(1)}%
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                vs previous {trend.periodComparison.period}
              </Typography>
            </Box>

            {chartData && (
              <Box sx={{ height: 48, mt: 1 }}>
                <Line data={chartData} options={defaultChartOptions} />
              </Box>
            )}
          </Box>
        )}

        {customMetrics && customMetrics.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {customMetrics.map((customMetric, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {customMetric.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: customMetric.color || 'text.primary',
                    }}
                  >
                    {customMetric.format
                      ? customMetric.format(customMetric.value)
                      : customMetric.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}
      </CardContent>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <Box
            component={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(255, 255, 255, 0.7)',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                border: 2,
                borderColor: 'primary.main',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                '@keyframes spin': {
                  '0%': {
                    transform: 'rotate(0deg)',
                  },
                  '100%': {
                    transform: 'rotate(360deg)',
                  },
                },
              }}
            />
          </Box>
        )}
      </AnimatePresence>

      {/* Error State */}
      <AnimatePresence>
        {error && (
          <Box
            component={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'error.light',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 2,
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography color="error.main" variant="body2">
                {error}
              </Typography>
              {onRefresh && (
                <IconButton onClick={onRefresh} size="small" sx={{ mt: 1, color: 'error.main' }}>
                  <ExpandMoreIcon />
                </IconButton>
              )}
            </Box>
          </Box>
        )}
      </AnimatePresence>
    </Card>
  );
};

export { StatsCard };
export default StatsCard;
