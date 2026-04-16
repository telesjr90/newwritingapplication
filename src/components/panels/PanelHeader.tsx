import React from 'react';
import styles from 'PanelHeader.module.scss';

interface PanelHeaderProps {
  title: string;
  subtitle?: string;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({ title, subtitle }) => {
  return (
    <div className={styles.panelHeader}>
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
};
