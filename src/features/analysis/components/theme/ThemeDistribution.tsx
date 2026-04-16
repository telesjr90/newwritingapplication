import { Box, useTheme } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface ThemeDistributionProps {
  data: {
    name: string;
    value: number;
  }[];
}

const ThemeDistribution = ({ data }: ThemeDistributionProps) => {
  const theme = useTheme();

  // Sort data by value in descending order
  const sortedData = [...data].sort((a, b) => b.value - a.value);

  return (
    <Box sx={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={sortedData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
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
          <YAxis
            label={{
              value: 'Theme Strength',
              angle: -90,
              position: 'insideLeft',
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 1,
            }}
            formatter={(value: number) => [
              `Strength: ${value.toFixed(2)}`,
              'Theme',
            ]}
          />
          <Bar
            dataKey="value"
            fill={theme.palette.primary.main}
            name="Theme Strength"
          />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default ThemeDistribution;
