import { Box, Chip, Typography } from '@mui/material';
import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartPoint, PlotPoint } from '@/features/analysis/components/narrative/components/types/narrative';
import {
  calculateChartDimensions,
  getPlotPointColor,
} from '@/features/analysis/components/narrative/components/utils/chartUtils';

/**
 * Props for the PlotChart component
 * @interface PlotChartProps
 * @property {ChartPoint[]} data - The transformed plot points data for the chart
 * @property {(point: PlotPoint) => void} onSelectPoint - Callback function when a plot point is selected
 * @property {PlotPoint[]} plotPoints - The original plot points data for reference
 */
interface PlotChartProps {
  data: ChartPoint[];
  onSelectPoint: (point: PlotPoint) => void;
  plotPoints: PlotPoint[];
}

/**
 * Custom tooltip content component for plot points
 * @component
 * @param {Object} props - Component props from Recharts
 * @param {boolean} props.active - Whether the tooltip is active
 * @param {Array} props.payload - Data payload for the tooltip
 * @returns {React.ReactElement | null} Tooltip content or null if inactive
 */
const CustomTooltip: React.FC<any> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as ChartPoint;
    return (
      <Box
        sx={{
          bgcolor: 'background.paper',
          p: 1,
          border: 1,
          borderColor: 'divider',
        }}
        role="tooltip"
      >
        <Typography variant="body2">
          Chapter {data.chapter || 'Unknown'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {data.description}
        </Typography>
        <Chip label={data.type.replace('_', ' ')} size="small" sx={{ mt: 1 }} />
      </Box>
    );
  }
  return null;
};

/**
 * PlotChart component displays a bar chart visualization of plot points
 * showing their significance across chapters.
 *
 * Features:
 * - Interactive bar chart with tooltips
 * - Chapter-based x-axis
 * - Significance-based y-axis
 * - Color-coded plot point types
 * - Accessible keyboard navigation
 *
 * @component
 * @example
 * ```tsx
 * <PlotChart
 *   data={chartData}
 *   onSelectPoint={handlePointSelect}
 *   plotPoints={narrativeData.plotPoints}
 * />
 * ```
 */
const PlotChart: React.FC<PlotChartProps> = ({
  data,
  onSelectPoint,
  plotPoints,
}) => {
  const { barWidth, margins } = calculateChartDimensions(800, data.length);

  return (
    <Box height={300}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={margins} barSize={barWidth}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="chapter"
            label={{ value: 'Chapter', position: 'bottom' }}
          />
          <YAxis
            label={{
              value: 'Significance',
              angle: -90,
              position: 'insideLeft',
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="significance"
            fill="#8884d8"
            onClick={data => {
              const plotPoint = plotPoints.find(
                p => p.chapter === data.chapter
              );
              if (plotPoint) {
                onSelectPoint(plotPoint);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Plot point"
            getFill={data => getPlotPointColor(data.type)}
          />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default PlotChart;
