import React from 'react';
import { MetricCard } from '@/components/metrics/MetricCard';
import styles from 'MetricsPanel.module.scss';

export interface MetricsPanelProps {
  metrics?: {
    readability: number;
    clarity: number;
    engagement: number;
    coherence: number;
  };
  isLoading?: boolean;
  error?: string;
}

const defaultMetrics = {
  readability: 0,
  clarity: 0,
  engagement: 0,
  coherence: 0
};

export const MetricsPanel: React.FC<MetricsPanelProps> = ({
  metrics = defaultMetrics,
  isLoading = false,
  error
}) => {
  const metricConfigs = [
    {
      label: 'Readability',
      value: metrics.readability,
      icon: 'icon-book',
      tooltipContent: 'Measures how easy your text is to read and understand'
    },
    {
      label: 'Clarity',
      value: metrics.clarity,
      icon: 'icon-lightning',
      tooltipContent: 'Evaluates how clear and well-structured your writing is'
    },
    {
      label: 'Engagement',
      value: metrics.engagement,
      icon: 'icon-target',
      tooltipContent: 'Indicates how engaging and captivating your content is'
    },
    {
      label: 'Coherence',
      value: metrics.coherence,
      icon: 'icon-link',
      tooltipContent: 'Assesses how well your ideas flow and connect together'
    }
  ];

  return (
    <div className={styles.metricsPanel}>
      <h2 className={styles.title}>Writing Metrics</h2>
      <div className={styles.grid}>
        {metricConfigs.map((metric) => (
          <MetricCard
            key={metric.label}
            {...metric}
            isLoading={isLoading}
            error={error}
          />
        ))}
      </div>
    </div>
  );
};
