import { AnalysisPanelProps } from '@/components/panels/types';
import { useEditorAnalysis } from '@/features/editor/hooks/useEditorAnalysis';
import React from 'react';
import styles from './StoryPointsPanel.module.scss';

export const StoryPointsPanel: React.FC<AnalysisPanelProps> = ({
  documentId,
  content,
  analysis,
  isAnalyzing,
  onUpdate,
}) => {
  const { analysis: currentAnalysis, isAnalyzing: analyzing } = useEditorAnalysis({
    documentId,
    content,
    segments: [{ id: 'main', content }],
    lastAnalysisState: analysis || {},
    onAnalysisComplete: onUpdate,
  });

  const storyPoints = currentAnalysis?.storyPoints || [];
  const loading = isAnalyzing || analyzing;

  const getStoryPointTypeIcon = (type: string) => {
    switch (type) {
      case 'setup':
        return '📝';
      case 'inciting_incident':
        return '⚡';
      case 'rising_action':
        return '📈';
      case 'climax':
        return '🎯';
      case 'falling_action':
        return '📉';
      case 'resolution':
        return '🎬';
      default:
        return '📌';
    }
  };

  return (
    <div className={styles.storyPointsPanel}>
      {loading ? (
        <div className={styles.loading}>Analyzing story points...</div>
      ) : (
        <div className={styles.timeline}>
          {storyPoints.map((point, index) => (
            <div key={point.id} className={styles.storyPoint}>
              <div className={styles.pointIcon}>{getStoryPointTypeIcon(point.type)}</div>

              <div className={styles.pointContent}>
                <div className={styles.pointHeader}>
                  <h3>{point.type.replace('_', ' ').toUpperCase()}</h3>
                  <span className={styles.chapter}>Chapter {point.chapter}</span>
                </div>

                <p className={styles.description}>{point.description}</p>

                <div className={styles.pointDetails}>
                  {point.characters?.length > 0 && (
                    <div className={styles.characters}>
                      <h4>Key Characters:</h4>
                      <div className={styles.tags}>
                        {point.characters.map(char => (
                          <span key={char} className={styles.tag}>
                            {char}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {point.themes?.length > 0 && (
                    <div className={styles.themes}>
                      <h4>Themes:</h4>
                      <div className={styles.tags}>
                        {point.themes.map(theme => (
                          <span key={theme} className={styles.tag}>
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className={styles.significance}>
                    <h4>Significance:</h4>
                    <div className={styles.significanceBar}>
                      <div
                        className={styles.significanceFill}
                        style={{ width: `${point.significance * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
