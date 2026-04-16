import React from 'react';
import styles from './ConnectionsPanel.module.scss';

export const ConnectionsPanel: React.FC = () => {
  return (
    <div className={styles.container}>
      <h3>Character Connections</h3>
      <div className={styles.sections}>
        <div className={styles.section}>
          <h4>Character Network</h4>
          <div className={styles.visualization}>
            {/* Placeholder for character network visualization */}
            <div className={styles.placeholder}>Character network visualization coming soon...</div>
          </div>
        </div>
        <div className={styles.section}>
          <h4>Key Relationships</h4>
          <div className={styles.relationships}>
            <div className={styles.relationship}>
              <div className={styles.type}>Protagonist - Antagonist</div>
              <div className={styles.strength}>Strong Conflict</div>
            </div>
            <div className={styles.relationship}>
              <div className={styles.type}>Mentor - Protagonist</div>
              <div className={styles.strength}>Supportive</div>
            </div>
            <div className={styles.relationship}>
              <div className={styles.type}>Love Interest - Protagonist</div>
              <div className={styles.strength}>Developing</div>
            </div>
          </div>
        </div>
        <div className={styles.section}>
          <h4>Character Development</h4>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <div className={styles.label}>Active Arcs</div>
              <div className={styles.value}>5</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.label}>Completed Arcs</div>
              <div className={styles.value}>2</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.label}>Arcs Needing Attention</div>
              <div className={styles.value}>1</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
