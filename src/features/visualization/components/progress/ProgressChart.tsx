import React from 'react';
import { Line } from 'react-chartjs-2';
import { Progress } from '@/features/visualization/components/progress/types/progress';

interface ProgressChartProps {
  history: Progress[];
  timeRange: 'day' | 'week' | 'month';
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ history, timeRange }) => {
  const data = {
    labels: history.map(h => new Date(h.timestamp).toLocaleDateString()),
    datasets: [{
      label: 'Progress',
      data: history.map(h => h.progress),
      fill: false,
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.1
    }]
  };

  const options = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        max: 100
      }
    }
  };

  return (
    <div className="progress-chart">
      <h3>Progress Over Time</h3>
      <Line data={data} options={options} />
    </div>
  );
}; 
