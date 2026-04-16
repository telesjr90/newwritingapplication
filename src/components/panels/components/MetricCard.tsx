import clsx from 'clsx';
import React from 'react';
import { MetricCardProps } from '@/components/panels/components/types';
import styles from 'MetricCard.module.scss';

export const MetricCard: React.FC<MetricCardProps> = ({
  value,
  label,
  trend,
  icon
}) => {
  const trendClass = trend ? (trend > 0 ? styles.positive : styles.negative) : '';

  return (
    <div className={styles.metricCard} role="figure" aria-label={`${label}: ${value}`}>
      {icon && <div className={styles.icon}>{icon}</div>}
      <div className={styles.content}>
        <div className={styles.value}>
          {value}
          {trend && (
            <span className={clsx(styles.trend, trendClass)}>
              {trend > 0 ? '+' : ''}{trend}%
            </span>
          )}
        </div>
        <div className={styles.label}>{label}</div>
      </div>
    </div>
  );
};
