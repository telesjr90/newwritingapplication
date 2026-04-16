import type { ThemeDistribution } from '@/features/analysis/types/themeTypes';
import { ArcElement, Chart, Legend, Tooltip } from 'chart.js/auto';
import React from 'react';
import { Pie } from 'react-chartjs-2/dist/index';
import styles from './ThemeAnalysis.module.scss';

Chart.register(ArcElement, Tooltip, Legend);

interface ThemeAnalysisProps {
  themes: ThemeDistribution[];
  onThemeClick?: (theme: string) => void;
}

export const ThemeAnalysis: React.FC<ThemeAnalysisProps> = ({ themes, onThemeClick }) => {
  const chartData = {
    labels: themes.map(theme => theme.name),
    datasets: [
      {
        data: themes.map(theme => theme.count),
        backgroundColor: ['#007bff', '#28a745', '#dc3545', '#ffc107', '#17a2b8', '#6c757d'],
      },
    ],
  };

  const options = {
    onClick: (event: ChartEvent, elements: ActiveElement[]): void => {
      if (elements.length > 0) {
        const index = elements[0]._index;
        onThemeClick?.(themes[index].name);
      }
    },
  };

  return (
    <div className={styles.themeAnalysisContainer}>
      <Pie data={chartData} options={options} />
    </div>
  );
};
