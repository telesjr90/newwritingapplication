import React from 'react';
import styles from 'Toolbar.module.scss';

export interface ToolbarProps {
  children: React.ReactNode;
  wordCount?: number;
  readingTime?: number;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  children,
  wordCount,
  readingTime
}) => {
  return (
    <div className={styles.toolbar}>
      <div className={styles.content}>
        {children}
      </div>
      {(wordCount !== undefined || readingTime !== undefined) && (
        <div className={styles.stats}>
          {wordCount !== undefined && (
            <span className={styles.stat}>
              {wordCount.toLocaleString()} words
            </span>
          )}
          {readingTime !== undefined && (
            <span className={styles.stat}>
              {readingTime} min read
            </span>
          )}
        </div>
      )}
    </div>
  );
};
