import React from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TrendData } from '../types/stats';

interface TrendChartProps {
  data: TrendData[];
  color: string;
  height?: number;
  showAxis?: boolean;
}

export const TrendChart: React.FC<TrendChartProps> = ({
  data,
  color,
  height = 60,
  showAxis = false,
}) => {
  const chartData = data.map(item => ({
    timestamp: item.timestamp.toLocaleDateString(),
    value: item.value,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
        {showAxis && (
          <>
            <XAxis dataKey="timestamp" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={30} />
          </>
        )}
        <Tooltip
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.9)',
            border: 'none',
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
          labelStyle={{ color: '#666' }}
        />
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          fill={`url(#gradient-${color})`}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
