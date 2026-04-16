import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import React from 'react';
import { Line } from 'react-chartjs-2';
import { DomainMetricsChartProps } from '../../types';
import styles from './styles.module.scss';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export const DomainMetricsChart: React.FC<DomainMetricsChartProps> = ({
  metrics,
  timeRange,
  height = 300,
}) => {
  const labels = metrics.map((_, index) => `T-${metrics.length - index}`);

  const data = {
    labels,
    datasets: [
      {
        label: 'Stability',
        data: metrics.map(m => m.stability * 100),
        borderColor: '#10b981', // emerald-500
        tension: 0.1,
      },
      {
        label: 'Complexity',
        data: metrics.map(m => (1 - m.complexity) * 100), // Inverted for better visualization
        borderColor: '#3b82f6', // blue-500
        tension: 0.1,
      },
      {
        label: 'Coverage',
        data: metrics.map(m => m.coverage * 100),
        borderColor: '#f59e0b', // amber-500
        tension: 0.1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value: number) => `${value}%`,
        },
      },
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`,
        },
      },
    },
  };

  return (
    <div className={styles.container} style={{ height }}>
      <Line data={data} options={options} />
    </div>
  );
};
