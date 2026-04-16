import { ChartData, ChartOptions } from 'chart.js';
import React from 'react';
import { BaseChart } from '@/components/viz/charts/BaseChart';

export interface ProgressData {
  dates: string[];
  wordCounts: number[];
  goals: number[];
}

interface ProgressChartProps {
  data: ProgressData;
  height?: number;
  className?: string;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({
  data,
  height,
  className,
}) => {
  const chartData: ChartData<'line'> = {
    labels: data.dates,
    datasets: [
      {
        label: 'Word Count',
        data: data.wordCounts,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.4,
      },
      {
        label: 'Goal',
        data: data.goals,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderDash: [5, 5],
        tension: 0,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    plugins: {
      title: {
        display: true,
        text: 'Writing Progress',
        font: {
          size: 16,
          weight: 'bold',
        },
      },
      tooltip: {
        callbacks: {
          label: context => {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            return `${label}: ${value.toLocaleString()} words`;
          },
        },
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Word Count',
        },
        ticks: {
          callback: value => value.toLocaleString(),
        },
      },
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
    },
  };

  return (
    <BaseChart
      type="line"
      data={chartData}
      options={options}
      height={height}
      className={className}
    />
  );
};

ProgressChart.displayName = 'ProgressChart';
