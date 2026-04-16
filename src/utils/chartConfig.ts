import { ChartData, ChartOptions } from 'chart.js';
import { ChartType } from '@/utils/types/visualization';

export const defaultColors = {
  light: [
    '#2E7D32', // green
    '#1565C0', // blue
    '#D84315', // orange
    '#4527A0', // purple
    '#C62828', // red
    '#00838F', // cyan
    '#EF6C00', // deep orange
    '#2E7D32'  // green
  ],
  dark: [
    '#4CAF50', // green
    '#2196F3', // blue
    '#FF5722', // orange
    '#673AB7', // purple
    '#F44336', // red
    '#00BCD4', // cyan
    '#FF9800', // deep orange
    '#4CAF50'  // green
  ]
};

export const getChartColors = (isDarkMode: boolean) => ({
  primary: isDarkMode ? '#4CAF50' : '#2E7D32',
  secondary: isDarkMode ? '#2196F3' : '#1565C0',
  background: isDarkMode ? '#1E1E1E' : '#FFFFFF',
  text: isDarkMode ? '#FFFFFF' : '#000000',
  grid: isDarkMode ? '#424242' : '#E0E0E0',
  tooltip: {
    background: isDarkMode ? '#424242' : '#FFFFFF',
    border: isDarkMode ? '#757575' : '#E0E0E0'
  }
});

export const getDefaultChartOptions = <T extends ChartType>(
  type: T,
  title: string,
  isDarkMode: boolean,
  animate = true
): ChartOptions<T> => {
  const colors = getChartColors(isDarkMode);

  return {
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
    } : undefined
  };
};

export const createChartDataset = (
  label: string,
  data: number[],
  index: number,
  isDarkMode: boolean
) => ({
  label,
  data,
  backgroundColor: defaultColors[isDarkMode ? 'dark' : 'light'][index % 8],
  borderColor: defaultColors[isDarkMode ? 'dark' : 'light'][index % 8],
  borderWidth: 1
});

export const formatChartData = <T extends ChartType>(
  labels: string[],
  datasets: Array<{
    label: string;
    data: number[];
    color?: string;
  }>,
  isDarkMode: boolean
): ChartData<T> => ({
  labels,
  datasets: datasets.map((dataset, index) => ({
    ...createChartDataset(dataset.label, dataset.data, index, isDarkMode),
    backgroundColor: dataset.color || defaultColors[isDarkMode ? 'dark' : 'light'][index % 8]
  }))
});
