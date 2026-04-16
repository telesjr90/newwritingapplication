import React, { FC, useEffect, useState } from 'react';
import { Tooltip } from '@/design-system/atoms/Tooltip/Tooltip';
import styles from 'MetricCard.module.scss';

export interface MetricCardProps {
  label: string;
  value: number;
  icon: string;
  tooltipContent: string;
  isLoading?: boolean;
  error?: string;
  maxValue?: number;
}

export const MetricCard: FC<MetricCardProps> = ({
  label,
  value,
  icon,
  tooltipContent,
  isLoading = false,
  error,
  maxValue = 100
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isLoading && !error) {
      const timer = setTimeout(() => {
        setDisplayValue(value);
      }, 200); // Slight delay for animation
      return () => clearTimeout(timer);
    }
  }, [value, isLoading, error]);

  const getStatusClass = () => {
    if (error) {return styles.error;}
    if (isLoading) {return styles.loading;}
    return '';
  };

  return (
    <div className={`${styles.metricCard} ${getStatusClass()}`}>
      <Tooltip
        content={tooltipContent}
        variant="light"
        placement="top"
        showArrow={true}
      >
        <div className={styles.content}>
          <div className={styles.header}>
            <span className={styles.label}>{label}</span>
            <i className={`${styles.icon} ${icon}`} aria-hidden="true" />
          </div>

          <div className={styles.valueContainer}>
            {error ? (
              <span className={styles.errorText}>{error}</span>
            ) : isLoading ? (
              <div className={styles.loadingIndicator} />
            ) : (
              <div className={styles.value}>
                <span className={styles.number}>{displayValue}</span>
                <span className={styles.maxValue}>/{maxValue}</span>
              </div>
            )}
          </div>
        </div>
      </Tooltip>
    </div>
  );
};

