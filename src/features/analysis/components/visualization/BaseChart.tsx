import {
    ArcElement, BarElement, CategoryScale, Chart as ChartJS, ChartData,
    ChartOptions as ChartJSOptions,
    ChartType, Filler, Legend, LinearScale, LineElement, PointElement, RadialLinearScale, Title, Tooltip
} from 'chart.js';
import React from 'react';
import { Chart } from 'react-chartjs-2';
import { ChartOptions } from '@/features/analysis/components/visualization/types/visualization';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
  Title
);

export interface BaseChartProps<TType extends ChartType = ChartType> {
  type: TType;
  data: ChartData<TType>;
  title: string;
  options?: Partial<ChartOptions>;
  className?: string;
  onDataPointClick?: (dataIndex: number, datasetIndex: number) => void;
}

export const BaseChart = <TType extends ChartType = ChartType>({
  type,
  data,
  title,
  options = {},
  className = '',
  onDataPointClick
}: BaseChartProps<TType>): React.ReactElement => {
  const {
    isDarkMode = false,
    height = 300,
    width = 600,
    animate = true
  } = options;

  const getDefaultColors = (isDark: boolean) => ({
    primary: isDark ? '#4CAF50' : '#2E7D32',
    secondary: isDark ? '#2196F3' : '#1565C0',
    background: isDark ? '#1E1E1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#000000',
    grid: isDark ? '#424242' : '#E0E0E0',
    tooltip: {
      background: isDark ? '#424242' : '#FFFFFF',
      border: isDark ? '#757575' : '#E0E0E0'
    }
  });

  const colors = getDefaultColors(isDarkMode);

  const chartOptions: ChartJSOptions<TType> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: animate ? 750 : 0
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: colors.text,
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: title,
        color: colors.text,
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        enabled: true,
        backgroundColor: colors.tooltip.background,
        titleColor: colors.text,
        bodyColor: colors.text,
        borderColor: colors.tooltip.border,
        borderWidth: 1
      }
    },
    scales: type !== 'doughnut' && type !== 'pie' ? {
      x: {
        grid: {
          color: colors.grid
        },
        ticks: {
          color: colors.text
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: colors.grid
        },
        ticks: {
          color: colors.text
        }
      }
    } : undefined,
    onClick: onDataPointClick ? (event, elements) => {
      if (elements.length > 0) {
        const element = elements[0];
        onDataPointClick(element.index, element.datasetIndex);
      }
    } : undefined
  };

  return (
    <div
      className={`base-chart ${className}`}
      style={{ width, height }}
    >
      <Chart
        type={type}
        data={data}
        options={chartOptions}
      />
    </div>
  );
};
