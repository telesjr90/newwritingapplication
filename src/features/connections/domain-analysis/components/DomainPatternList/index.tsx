import React from 'react';
import { DomainPatternListProps } from '../../types';
import styles from './styles.module.scss';

export const DomainPatternList: React.FC<DomainPatternListProps> = ({
  positivePatterns,
  negativePatterns,
  className,
}) => {
  return (
    <div className={`${styles.container} ${className || ''}`}>
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Positive Patterns</h3>
        <div className={styles.patternList}>
          {positivePatterns.map(pattern => (
            <div key={pattern.id} className={`${styles.pattern} ${styles.positive}`}>
              <div className={styles.patternHeader}>
                <span className={styles.patternIcon}>✓</span>
                <h4 className={styles.patternName}>{pattern.name}</h4>
              </div>
              <p className={styles.patternDescription}>{pattern.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Areas for Improvement</h3>
        <div className={styles.patternList}>
          {negativePatterns.map(pattern => (
            <div key={pattern.id} className={`${styles.pattern} ${styles.negative}`}>
              <div className={styles.patternHeader}>
                <span className={styles.patternIcon}>!</span>
                <h4 className={styles.patternName}>{pattern.name}</h4>
              </div>
              <p className={styles.patternDescription}>{pattern.description}</p>
              {pattern.remediation && (
                <div className={styles.remediation}>
                  <span className={styles.remediationLabel}>Suggestion:</span>
                  <p className={styles.remediationText}>{pattern.remediation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {positivePatterns.length === 0 && negativePatterns.length === 0 && (
        <div className={styles.emptyState}>
          <p>No patterns detected yet</p>
        </div>
      )}
    </div>
  );
};
