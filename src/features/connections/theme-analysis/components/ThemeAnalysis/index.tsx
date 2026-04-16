import { ArcElement, Chart, Legend, Tooltip } from 'chart.js/auto';
import React from 'react';
import { Pie } from 'react-chartjs-2';
import { ThemeAnalysisProps } from '../../types';
import styles from './styles.module.scss';

Chart.register(ArcElement, Tooltip, Legend);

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
    onClick: (_event: unknown, elements: unknown[]) => {
      if (elements.length > 0) {
        const index = (elements[0] as { index: number }).index;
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
