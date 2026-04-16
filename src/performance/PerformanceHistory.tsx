import React, { useState } from 'react';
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
import { PerformanceMetrics } from './PerformanceMonitor';

interface PerformanceDataPoint {
  timestamp: number;
  fps: number;
  memoryUsage: number;
  fcp: number;
  lcp: number;
  fid: number;
  cls: number;
}

const MAX_HISTORY_POINTS = 100;

export const usePerformanceHistory = () => {
  const [history, setHistory] = useState<PerformanceDataPoint[]>([]);

  const addDataPoint = (metrics: PerformanceMetrics) => {
    setHistory(prev => {
      const newPoint: PerformanceDataPoint = {
        timestamp: Date.now(),
        fps: metrics.fps,
        memoryUsage: metrics.memory.usedJSHeapSize / (1024 * 1024), // Convert to MB
        fcp: metrics.timing.fcp,
        lcp: metrics.timing.lcp,
        fid: metrics.timing.fid,
        cls: metrics.timing.cls,
      };

      const newHistory = [...prev, newPoint];
      if (newHistory.length > MAX_HISTORY_POINTS) {
        newHistory.shift();
      }
      return newHistory;
    });
  };

  return { history, addDataPoint };
};

interface Props {
  history: PerformanceDataPoint[];
}

export const PerformanceHistory: React.FC<Props> = ({ history }) => {
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`;
  };

  const formatValue = (value: number) => {
    return Number(value.toFixed(2));
  };

  const charts = [
    {
      title: 'FPS Over Time',
      dataKey: 'fps',
      color: '#2196f3',
      unit: '',
    },
    {
      title: 'Memory Usage (MB) Over Time',
      dataKey: 'memoryUsage',
      color: '#4caf50',
      unit: 'MB',
    },
    {
      title: 'Web Vitals Over Time',
      metrics: [
        { key: 'fcp', name: 'FCP', color: '#f44336' },
        { key: 'lcp', name: 'LCP', color: '#ff9800' },
        { key: 'fid', name: 'FID', color: '#9c27b0' },
      ],
      unit: 'ms',
    },
    {
      title: 'Cumulative Layout Shift Over Time',
      dataKey: 'cls',
      color: '#795548',
      unit: '',
    },
  ];

  return (
    <div style={{ marginTop: '24px' }}>
      <h3>Performance History</h3>
      <div style={{ display: 'grid', gap: '24px', marginTop: '16px' }}>
        {charts.map((chart, index) => (
          <div
            key={index}
            style={{
              backgroundColor: '#fff',
              padding: '16px',
              borderRadius: '4px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <h4 style={{ marginBottom: '16px' }}>{chart.title}</h4>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={formatTimestamp}
                    interval="preserveStartEnd"
                  />
                  <YAxis />
                  <Tooltip
                    labelFormatter={formatTimestamp}
                    formatter={(value: number) =>
                      [formatValue(value), chart.unit].filter(Boolean).join(' ')
                    }
                  />
                  <Legend />
                  {chart.dataKey ? (
                    <Line
                      type="monotone"
                      dataKey={chart.dataKey}
                      stroke={chart.color}
                      dot={false}
                      name={chart.dataKey.toUpperCase()}
                    />
                  ) : (
                    chart.metrics?.map(metric => (
                      <Line
                        key={metric.key}
                        type="monotone"
                        dataKey={metric.key}
                        stroke={metric.color}
                        dot={false}
                        name={metric.name}
                      />
                    ))
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
