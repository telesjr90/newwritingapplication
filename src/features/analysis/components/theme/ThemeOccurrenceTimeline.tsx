import { Box, Typography, useTheme } from '@mui/material';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ThemeOccurrence } from '@/features/analysis/components/theme/types';

interface ThemeOccurrenceTimelineProps {
  occurrences: ThemeOccurrence[];
  selectedThemeId?: string;
}

interface TimelinePoint {
  chapter: number;
  strength: number;
  context: string;
}

const ThemeOccurrenceTimeline = ({
  occurrences,
  selectedThemeId,
}: ThemeOccurrenceTimelineProps) => {
  const theme = useTheme();

  // Convert occurrences to timeline points
  const timelineData: TimelinePoint[] = occurrences.map(occ => ({
    chapter: occ.chapter,
    strength: occ.strength,
    context: occ.context,
  }));

  // Custom tooltip content
  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: any[];
    label?: string;
  }) => {
    if (!active || !payload?.length) {return null;}

    return (
      <Box
        sx={{
          backgroundColor: 'background.paper',
          p: 1.5,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          maxWidth: 300,
        }}
      >
        <Typography variant="subtitle2">Chapter {label}</Typography>
        <Typography variant="body2" sx={{ color: theme.palette.primary.main }}>
          Strength: {payload[0].value}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            mt: 1,
            fontSize: '0.875rem',
            maxHeight: 100,
            overflow: 'auto',
          }}
        >
          {payload[0].payload.context}
        </Typography>
      </Box>
    );
  };

  if (!timelineData.length) {
    return (
      <Box
        sx={{
          height: 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          No occurrences found
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart
          data={timelineData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <XAxis
            dataKey="chapter"
            type="number"
            label={{ value: 'Chapter', position: 'insideBottom', offset: -5 }}
          />
          <YAxis
            label={{
              value: 'Theme Strength',
              angle: -90,
              position: 'insideLeft',
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="strength"
            stroke={theme.palette.primary.main}
            strokeWidth={selectedThemeId ? 2 : 1}
            dot={false}
          />
          <Scatter
            data={timelineData}
            dataKey="strength"
            fill={theme.palette.primary.main}
            line={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default ThemeOccurrenceTimeline;
