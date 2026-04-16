import React, { useMemo } from 'react';
import { ThemeListProps } from '../../types';
import styles from './styles.module.scss';

export const ThemeList: React.FC<ThemeListProps> = ({ themes, onThemeClick, selectedThemeId }) => {
  const sortedThemes = useMemo(() => [...themes].sort((a, b) => b.strength - a.strength), [themes]);

  return (
    <div className={styles.container}>
      {sortedThemes.map(theme => (
        <div
          key={theme.id}
          className={`${styles.themeCard} ${selectedThemeId === theme.id ? styles.selected : ''}`}
          onClick={() => onThemeClick(theme.id)}
        >
          <div className={styles.header}>
            <h3 className={styles.title}>{theme.name}</h3>
            <span className={styles.occurrenceCount}>{theme.occurrences.length} occurrences</span>
          </div>

          <div className={styles.strengthSection}>
            <div className={styles.strengthHeader}>
              <span className={styles.strengthLabel}>Strength</span>
              <span className={styles.strengthValue}>{(theme.strength * 100).toFixed(1)}%</span>
            </div>
            <div className={styles.strengthBar}>
              <div
                className={styles.strengthProgress}
                style={{ width: `${theme.strength * 100}%` }}
              />
            </div>
          </div>

          {theme.relatedThemes.length > 0 && (
            <div className={styles.relatedSection}>
              <h4 className={styles.relatedTitle}>Related Themes</h4>
              <div className={styles.relatedTags}>
                {theme.relatedThemes.slice(0, 3).map((relatedTheme, index) => (
                  <span key={index} className={styles.tag}>
                    {relatedTheme}
                  </span>
                ))}
                {theme.relatedThemes.length > 3 && (
                  <span className={styles.moreTag}>+{theme.relatedThemes.length - 3} more</span>
                )}
              </div>
            </div>
          )}

          {theme.occurrences.length > 0 && (
            <div className={styles.occurrenceSection}>
              <h4 className={styles.occurrenceTitle}>Recent Occurrence</h4>
              <div className={styles.occurrenceContent}>
                <div className={styles.occurrenceLine}>Line {theme.occurrences[0].line}</div>
                <div className={styles.occurrenceContext}>{theme.occurrences[0].context}</div>
              </div>
              {theme.occurrences.length > 1 && (
                <div className={styles.moreOccurrences}>
                  +{theme.occurrences.length - 1} more occurrences
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {sortedThemes.length === 0 && (
        <div className={styles.emptyState}>
          <span>No themes detected yet</span>
        </div>
      )}
    </div>
  );
};
