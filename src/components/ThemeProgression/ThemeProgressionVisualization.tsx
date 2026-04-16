import { Box, Paper, Typography, useTheme } from '@mui/material';
import React, { useCallback, useMemo } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface ThemeOccurrence {
  chapterId: string;
  chapterTitle: string;
  position: number;
  themes: {
    [key: string]: number;
  };
}

interface ThemeProgressionData {
  occurrences: ThemeOccurrence[];
  themes: string[];
}

interface ThemeProgressionVisualizationProps {
  data: ThemeProgressionData;
  onPointClick?: (chapterId: string, theme: string) => void;
}

export const ThemeProgressionVisualization: React.FC<ThemeProgressionVisualizationProps> = ({
  data,
  onPointClick,
}) => {
  const theme = useTheme();

  // Generate colors for each theme
  const themeColors = useMemo(() => {
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.error.main,
      theme.palette.warning.main,
      theme.palette.info.main,
      theme.palette.success.main,
    ];

    return data.themes.reduce((acc, themeName, index) => {
      acc[themeName] = colors[index % colors.length];
      return acc;
    }, {} as { [key: string]: string });
  }, [data.themes, theme.palette]);

  // Format data for the chart
  const chartData = useMemo(() => {
    return data.occurrences.map(occurrence => ({
      name: occurrence.chapterTitle,
      chapterId: occurrence.chapterId,
      position: occurrence.position,
      ...occurrence.themes,
    }));
  }, [data.occurrences]);

  // Custom tooltip content
  const CustomTooltip = useCallback(({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle2">{label}</Typography>
          {payload.map((entry: any) => (
            <Box key={entry.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 0.5 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: entry.color,
                }}
              />
              <Typography variant="body2">
                {entry.name}: {entry.value.toFixed(2)}
              </Typography>
            </Box>
          ))}
        </Paper>
      );
    }
    return null;
  }, []);

  // Handle click on data point
  const handleClick = useCallback(
    (point: any) => {
      if (onPointClick && point.activePayload) {
        const { chapterId } = point.activePayload[0].payload;
        const theme = point.activePayload[0].dataKey;
        onPointClick(chapterId, theme);
      }
    },
    [onPointClick]
  );

  return (
    <Paper elevation={3} sx={{ p: 3, height: '100%', minHeight: 400 }}>
      <Typography variant="h6" gutterBottom>
        Theme Progression
      </Typography>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 70,
          }}
          onClick={handleClick}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            height={70}
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis />
          <Tooltip content={CustomTooltip} />
          <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }} />
          {data.themes.map(themeName => (
            <Line
              key={themeName}
              type="monotone"
              dataKey={themeName}
              name={themeName}
              stroke={themeColors[themeName]}
              strokeWidth={2}
              dot={{
                r: 4,
                strokeWidth: 2,
                cursor: 'pointer',
              }}
              activeDot={{
                r: 6,
                strokeWidth: 2,
                cursor: 'pointer',
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
};
