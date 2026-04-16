import { Box, Typography, useTheme } from '@mui/material';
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
import { CharacterArc } from '@/features/analysis/components/character/types';

interface CharacterArcDisplayProps {
  arcs: CharacterArc[];
  selectedCharacterId?: string;
}

interface ChartPoint {
  chapter: number;
  value: number;
  event: string;
  type: string;
}

const CharacterArcDisplay = ({
  arcs,
  selectedCharacterId,
}: CharacterArcDisplayProps) => {
  const theme = useTheme();

  // Convert arc data to chart format
  const chartData = arcs.reduce<ChartPoint[]>((acc, arc) => {
    const points = arc.points.map(point => ({
      chapter: point.chapter,
      value: point.value,
      event: point.event,
      type: arc.type,
    }));
    return [...acc, ...points];
  }, []);

  // Sort points by chapter
  chartData.sort((a, b) => a.chapter - b.chapter);

  // Get unique arc types for legend
  const arcTypes = Array.from(new Set(arcs.map(arc => arc.type)));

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
        }}
      >
        <Typography variant="subtitle2">Chapter {label}</Typography>
        {payload.map((entry, index) => (
          <Box key={index}>
            <Typography
              variant="body2"
              sx={{ color: entry.color }}
            >{`${entry.dataKey}: ${entry.value}`}</Typography>
            <Typography variant="caption" display="block">
              {entry.payload.event}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <Box sx={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="chapter"
            label={{ value: 'Chapter', position: 'insideBottom', offset: -5 }}
          />
          <YAxis
            label={{
              value: 'Character Development',
              angle: -90,
              position: 'insideLeft',
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {arcTypes.map((type, index) => (
            <Line
              key={type}
              type="monotone"
              dataKey="value"
              data={chartData.filter(point => point.type === type)}
              name={type}
              stroke={theme.palette.primary[`${(index + 1) * 100}`]}
              strokeWidth={selectedCharacterId ? 2 : 1}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default CharacterArcDisplay;
