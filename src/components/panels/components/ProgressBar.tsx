import clsx from 'clsx';
import React from 'react';
import { ProgressBarProps } from '@/components/panels/components/types';
import styles from 'ProgressBar.module.scss';

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showLabel = true,
  size = 'md',
  color = 'primary'
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={styles.container}>
      {label && showLabel && (
        <div className={styles.label}>
          {label}
          <span className={styles.value}>{percentage.toFixed(0)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className={clsx(styles.progressBar, styles[size])}
      >
        <div
          className={clsx(styles.fill, styles[color])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
