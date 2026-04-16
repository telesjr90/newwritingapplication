import React from 'react';
import styles from './OverviewPanel.module.scss';

export const OverviewPanel: React.FC = () => {
  return (
    <div className={styles.container}>
      <h3>Overview</h3>
      <div className={styles.metrics}>
        <div className={styles.metric}>
          <div className={styles.label}>Words</div>
          <div className={styles.value}>12,345</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.label}>Sentences</div>
          <div className={styles.value}>1,234</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.label}>Readability</div>
          <div className={styles.value}>Grade 8</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.label}>Paragraphs</div>
          <div className={styles.value}>456</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.label}>Reading Level</div>
          <div className={styles.value}>Intermediate</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.label}>Writing Style</div>
          <div className={styles.value}>Descriptive</div>
        </div>
      </div>
    </div>
  );
};
