import React from 'react';
import styles from './StoryPanel.module.scss';

export const StoryPanel: React.FC = () => {
  return (
    <div className={styles.container}>
      <h3>Story Analysis</h3>
      <div className={styles.sections}>
        <div className={styles.section}>
          <h4>Plot Structure</h4>
          <div className={styles.visualization}>
            {/* Placeholder for plot visualization */}
            <div className={styles.placeholder}>Plot visualization coming soon...</div>
          </div>
        </div>
        <div className={styles.section}>
          <h4>Story Structure</h4>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <div className={styles.label}>Act 1</div>
              <div className={styles.value}>25%</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.label}>Act 2</div>
              <div className={styles.value}>50%</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.label}>Act 3</div>
              <div className={styles.value}>25%</div>
            </div>
          </div>
        </div>
        <div className={styles.section}>
          <h4>World-Building</h4>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <div className={styles.label}>Locations</div>
              <div className={styles.value}>15</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.label}>Cultures</div>
              <div className={styles.value}>8</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.label}>Magic Systems</div>
              <div className={styles.value}>3</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
