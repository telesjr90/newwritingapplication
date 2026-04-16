import React from 'react';
import styles from './EditorStatusBar.module.scss';

interface EditorStatusBarProps {
  wordCount: number;
  characterCount: number;
  readTime: string;
  sentiment?: number;
  complexity?: number;
  readability?: number;
  isAnalyzing: boolean;
  position: { line: number; column: number };
  connected: boolean;
  isEditing: boolean;
  lastSaved?: Date;
  error?: string;
}

export const EditorStatusBar: React.FC<EditorStatusBarProps> = ({
  wordCount,
  characterCount,
  readTime,
  sentiment,
  complexity,
  readability,
  isAnalyzing,
  position,
  connected,
  isEditing,
  lastSaved,
  error,
}) => {
  return (
    <div className={styles.statusBar}>
      <div className={styles.statsGroup}>
        <div className={styles.statItem}>
          <span className={styles.label}>Words</span>
          <span className={styles.value}>{wordCount}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.label}>Characters</span>
          <span className={styles.value}>{characterCount}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.label}>Read Time</span>
          <span className={styles.value}>{readTime}</span>
        </div>
      </div>

      {(sentiment !== undefined || complexity !== undefined || readability !== undefined) && (
        <div className={styles.statsGroup}>
          {sentiment !== undefined && (
            <div className={styles.statItem}>
              <span className={styles.label}>Sentiment</span>
              <span className={styles.value}>{sentiment.toFixed(1)}</span>
            </div>
          )}
          {complexity !== undefined && (
            <div className={styles.statItem}>
              <span className={styles.label}>Complexity</span>
              <span className={styles.value}>{complexity.toFixed(1)}</span>
            </div>
          )}
          {readability !== undefined && (
            <div className={styles.statItem}>
              <span className={styles.label}>Readability</span>
              <span className={styles.value}>{readability.toFixed(1)}</span>
            </div>
          )}
        </div>
      )}

      <div className={styles.position}>
        Ln {position.line}, Col {position.column}
      </div>

      <div className={`${styles.status} ${connected ? styles.connected : styles.disconnected}`}>
        {connected ? 'Connected' : 'Disconnected'}
        {isEditing && ' • Editing'}
        {lastSaved && ` • Saved ${lastSaved.toLocaleTimeString()}`}
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {isAnalyzing && <div className={styles.status}>Analyzing...</div>}
    </div>
  );
};
