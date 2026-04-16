import React from 'react';
import styles from './StatusBar.module.scss';

interface StatusBarProps {
  position: {
    line: number;
    column: number;
  };
  wordCount: number;
  characterCount: number;
  readTime: string;
  sentiment?: number;
  complexity?: number;
  readability?: number;
  isAnalyzing?: boolean;
  isEditing?: boolean;
  lastSaved?: Date;
  error?: string;
}

export const EditorStatusBar: React.FC<StatusBarProps> = ({
  position,
  wordCount,
  characterCount,
  readTime,
  sentiment,
  complexity,
  readability,
  isAnalyzing,
  isEditing,
  lastSaved,
  error,
}) => {
  return (
    <div className={styles.statusBar}>
      <div className={styles.leftGroup}>
        <div className={styles.position}>
          Ln {position.line}, Col {position.column}
        </div>
        <div className={styles.wordCount}>Words: {wordCount}</div>
        <div className={styles.characterCount}>Chars: {characterCount}</div>
        <div className={styles.readTime}>Read: {readTime}</div>
      </div>

      <div className={styles.centerGroup}>
        {sentiment !== undefined && (
          <div className={styles.sentiment}>Sentiment: {sentiment.toFixed(2)}</div>
        )}
        {complexity !== undefined && (
          <div className={styles.complexity}>Complexity: {complexity.toFixed(2)}</div>
        )}
        {readability !== undefined && (
          <div className={styles.readability}>Readability: {readability.toFixed(2)}</div>
        )}
        {isAnalyzing && <div className={styles.analyzing}>Analyzing...</div>}
      </div>

      <div className={styles.rightGroup}>
        {error && (
          <div className={styles.errorMessage} role="alert">
            {error}
          </div>
        )}

        <div className={styles.saveIndicator} aria-live="polite">
          {isEditing ? (
            <span className={styles.saving}>
              <span className={styles.savingDot} />
              Saving...
            </span>
          ) : lastSaved ? (
            <span className={styles.saved}>Last saved: {lastSaved.toLocaleTimeString()}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default EditorStatusBar;
