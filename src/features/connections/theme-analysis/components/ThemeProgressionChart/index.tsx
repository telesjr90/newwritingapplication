import React, { useState } from 'react';
import { ThemeAnalysis } from '../../types';
import styles from './styles.module.scss';

interface ThemeProgressionChartProps {
  analysis: ThemeAnalysis;
}

export const ThemeProgressionChart: React.FC<ThemeProgressionChartProps> = ({ analysis }) => {
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);

  if (!analysis.progressions || analysis.progressions.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>
          No theme progressions detected yet. Add more content to see how themes develop throughout
          your story.
        </p>
      </div>
    );
  }

  const getThemeColor = (theme: string): string => {
    const colors = [
      '#2196F3', // Blue
      '#4CAF50', // Green
      '#F44336', // Red
      '#9C27B0', // Purple
      '#FF9800', // Orange
      '#607D8B', // Blue Grey
      '#E91E63', // Pink
      '#009688', // Teal
    ];
    const hash = theme.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
    return colors[hash % colors.length];
  };

  const getArcIcon = (arc: string): string => {
    switch (arc) {
      case 'rising':
        return '↗';
      case 'falling':
        return '↘';
      case 'fluctuating':
        return '↕';
      default:
        return '→';
    }
  };

  // Find the maximum paragraph index across all progressions
  const maxIndex = Math.max(
    ...analysis.progressions.flatMap(p => p.progression.map(point => point.index))
  );

  return (
    <div className={styles.container}>
      <div className={styles.themesList}>
        {analysis.progressions.map(theme => (
          <div
            key={theme.theme}
            className={`${styles.themeItem} ${
              selectedTheme === theme.theme ? styles.selected : ''
            }`}
            onClick={() => setSelectedTheme(selectedTheme === theme.theme ? null : theme.theme)}
          >
            <div className={styles.themeHeader}>
              <span
                className={styles.themeColor}
                style={{ backgroundColor: getThemeColor(theme.theme) }}
              />
              <span className={styles.themeName}>
                {theme.theme.charAt(0).toUpperCase() + theme.theme.slice(1)}
              </span>
              <span className={styles.themeArc}>{getArcIcon(theme.arc)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.progressionChart}>
        <svg
          viewBox={`0 0 100 ${analysis.progressions.length * 20 + 10}`}
          preserveAspectRatio="none"
        >
          {/* Background grid */}
          <g className={styles.gridLines}>
            {[0, 25, 50, 75, 100].map(x => (
              <line
                key={`v-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="100"
                stroke="#e0e0e0"
                strokeWidth="0.5"
              />
            ))}
          </g>

          {/* Theme progression lines */}
          {analysis.progressions.map((theme, index) => {
            const points = theme.progression.map(point => ({
              x: (point.index / maxIndex) * 100,
              y: index * 20 + 10,
              strength: point.strength,
            }));

            if (points.length < 2) {
              return null;
            }

            const pathData = points
              .map((point, i) => {
                const x = point.x;
                const y = point.y - point.strength * 10;
                return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
              })
              .join(' ');

            return (
              <g
                key={theme.theme}
                className={`${styles.themeLine} ${
                  selectedTheme === theme.theme ? styles.selected : ''
                }`}
              >
                <path
                  d={pathData}
                  fill="none"
                  stroke={getThemeColor(theme.theme)}
                  strokeWidth="2"
                />
                {points.map((point, i) => (
                  <circle
                    key={i}
                    cx={point.x}
                    cy={point.y - point.strength * 10}
                    r="3"
                    fill={getThemeColor(theme.theme)}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {selectedTheme && (
        <div className={styles.themeDetails}>
          {analysis.progressions
            .find(p => p.theme === selectedTheme)
            ?.progression.map((point, index) => (
              <div key={index} className={styles.progressionPoint}>
                <div className={styles.pointHeader}>
                  <span className={styles.pointStrength}>
                    Strength: {Math.round(point.strength * 100)}%
                  </span>
                  <span className={styles.pointLocation}>Paragraph {point.index + 1}</span>
                </div>
                <div className={styles.pointContext}>
                  "
                  {point.context.length > 150 ? point.context.slice(0, 150) + '...' : point.context}
                  "
                </div>
              </div>
            ))}
        </div>
      )}

      <div className={styles.chartInfo}>
        <p>
          This chart shows how themes develop throughout your story. The height of each line
          indicates theme strength, and the arc icon shows the overall progression pattern. Click on
          a theme to see specific examples and context.
        </p>
      </div>
    </div>
  );
};
