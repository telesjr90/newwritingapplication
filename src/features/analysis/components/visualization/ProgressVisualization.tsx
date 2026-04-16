import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export interface ProgressData {
  timestamp: number;
  value: number;
  category?: string;
  label?: string;
  metadata?: Record<string, any>;
}

export interface ProgressVisualizationProps {
  data: ProgressData[];
  type: 'line' | 'bar' | 'pie' | 'area';
  title?: string;
  description?: string;
  width?: number | string;
  height?: number | string;
  colors?: string[];
  showLegend?: boolean;
  showTooltip?: boolean;
  showGrid?: boolean;
  animate?: boolean;
  groupBy?: 'day' | 'week' | 'month';
  customTooltip?: React.FC<any>;
  onDataPointClick?: (data: ProgressData) => void;
}

const defaultColors = [
  '#2563eb', // blue-600
  '#dc2626', // red-600
  '#16a34a', // green-600
  '#ca8a04', // yellow-600
  '#9333ea', // purple-600
  '#c026d3', // pink-600
  '#0891b2', // cyan-600
  '#ea580c', // orange-600
];

export const ProgressVisualization: React.FC<ProgressVisualizationProps> = ({
  data,
  type,
  title,
  description,
  width = '100%',
  height = 400,
  colors = defaultColors,
  showLegend = true,
  showTooltip = true,
  showGrid = true,
  animate = true,
  groupBy,
  customTooltip,
  onDataPointClick,
}) => {
  // Process and group data if needed
  const processedData = React.useMemo(() => {
    if (!groupBy) {return data;}

    const groupedData = data.reduce((acc, item) => {
      const date = new Date(item.timestamp);
      let key: string;

      switch (groupBy) {
        case 'day':
          key = date.toISOString().split('T')[0];
          break;
        case 'week':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        default:
          key = date.toISOString();
      }

      if (!acc[key]) {
        acc[key] = {
          timestamp: date.getTime(),
          value: 0,
          count: 0,
        };
      }

      acc[key].value += item.value;
      acc[key].count += 1;
      return acc;
    }, {} as Record<string, { timestamp: number; value: number; count: number }>);

    return Object.entries(groupedData).map(([key, { timestamp, value, count }]) => ({
      timestamp,
      value: value / count,
      label: key,
    }));
  }, [data, groupBy]);

  const renderChart = () => {
    const commonProps = {
      width: '100%',
      height: '100%',
      data: processedData,
      onClick: onDataPointClick ? (data: any) => onDataPointClick(data.payload) : undefined,
    };

    switch (type) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis
              dataKey="timestamp"
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            {showTooltip && (customTooltip ? <Tooltip content={customTooltip} /> : <Tooltip />)}
            {showLegend && <Legend />}
            <Line
              type="monotone"
              dataKey="value"
              stroke={colors[0]}
              activeDot={{ r: 8 }}
              isAnimationActive={animate}
            />
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis
              dataKey="timestamp"
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            {showTooltip && (customTooltip ? <Tooltip content={customTooltip} /> : <Tooltip />)}
            {showLegend && <Legend />}
            <Bar
              dataKey="value"
              fill={colors[0]}
              isAnimationActive={animate}
            />
          </BarChart>
        );

      case 'pie':
        return (
          <PieChart {...commonProps}>
            <Pie
              data={processedData}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="50%"
              outerRadius={80}
              isAnimationActive={animate}
            >
              {processedData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                />
              ))}
            </Pie>
            {showTooltip && (customTooltip ? <Tooltip content={customTooltip} /> : <Tooltip />)}
            {showLegend && <Legend />}
          </PieChart>
        );

      case 'area':
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis
              dataKey="timestamp"
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            {showTooltip && (customTooltip ? <Tooltip content={customTooltip} /> : <Tooltip />)}
            {showLegend && <Legend />}
            <Line
              type="monotone"
              dataKey="value"
              stroke={colors[0]}
              fill={colors[0]}
              fillOpacity={0.3}
              isAnimationActive={animate}
            />
          </LineChart>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      {title && <h3 className="text-lg font-semibold mb-2">{title}</h3>}
      {description && <p className="text-gray-600 text-sm mb-4">{description}</p>}
      <div style={{ width, height }}>
        <ResponsiveContainer>{renderChart()}</ResponsiveContainer>
      </div>
    </div>
  );
};

// Custom hooks for common progress visualization patterns
export function useProgressTrends(data: ProgressData[], options?: {
  groupBy?: ProgressVisualizationProps['groupBy'];
  rollingWindow?: number;
}) {
  return React.useMemo(() => {
    // Calculate trends and patterns in the progress data
    const trends = {
      average: data.reduce((sum, item) => sum + item.value, 0) / data.length,
      min: Math.min(...data.map(item => item.value)),
      max: Math.max(...data.map(item => item.value)),
      trend: data.length > 1
        ? (data[data.length - 1].value - data[0].value) / data.length
        : 0,
    };

    return trends;
  }, [data, options]);
}

export function useProgressComparison(
  dataSets: Record<string, ProgressData[]>,
  options?: {
    baseline?: string;
    metric?: 'absolute' | 'percentage' | 'relative';
  }
) {
  return React.useMemo(() => {
    const baseline = options?.baseline
      ? dataSets[options.baseline]
      : Object.values(dataSets)[0];

    const comparisons = Object.entries(dataSets).reduce((acc, [key, data]) => {
      if (data === baseline) {return acc;}

      const comparison = {
        absolute: data.reduce((sum, item) => sum + item.value, 0) -
          baseline.reduce((sum, item) => sum + item.value, 0),
        percentage:
          (data.reduce((sum, item) => sum + item.value, 0) /
            baseline.reduce((sum, item) => sum + item.value, 0)) *
          100,
        relative:
          (data.reduce((sum, item) => sum + item.value, 0) -
            baseline.reduce((sum, item) => sum + item.value, 0)) /
          baseline.reduce((sum, item) => sum + item.value, 0),
      };

      acc[key] = comparison;
      return acc;
    }, {} as Record<string, { absolute: number; percentage: number; relative: number }>);

    return comparisons;
  }, [dataSets, options]);
} 