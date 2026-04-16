import { AnalysisPanelProps } from '@/components/panels/types';
import { useEditorAnalysis } from '@/features/editor/hooks/useEditorAnalysis';
import React from 'react';
import styles from './SceneAnalysisPanel.module.scss';

export const SceneAnalysisPanel: React.FC<AnalysisPanelProps> = ({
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

  const scenes = currentAnalysis?.scenes || [];
  const loading = isAnalyzing || analyzing;

  return (
    <div className={styles.sceneAnalysisPanel}>
      {loading ? (
        <div className={styles.loading}>Analyzing scenes...</div>
      ) : (
        <div className={styles.sceneList}>
          {scenes.map((scene, index) => (
            <div key={scene.id} className={styles.sceneCard}>
              <div className={styles.sceneHeader}>
                <h3>Scene {index + 1}</h3>
                <div className={styles.sceneMetrics}>
                  <span>Words: {scene.wordCount}</span>
                  <span>Pacing: {scene.pacing.toFixed(1)}</span>
                </div>
              </div>

              <div className={styles.sceneContent}>
                <p className={styles.sceneText}>{scene.text}</p>

                <div className={styles.sceneDetails}>
                  {scene.characters?.length > 0 && (
                    <div className={styles.characterList}>
                      <h4>Characters Present:</h4>
                      <div className={styles.tags}>
                        {scene.characters.map(char => (
                          <span key={char} className={styles.tag}>
                            {char}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {scene.locations?.length > 0 && (
                    <div className={styles.locationList}>
                      <h4>Locations:</h4>
                      <div className={styles.tags}>
                        {scene.locations.map(location => (
                          <span key={location} className={styles.tag}>
                            {location}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {scene.themes?.length > 0 && (
                    <div className={styles.themeList}>
                      <h4>Themes:</h4>
                      <div className={styles.tags}>
                        {scene.themes.map(theme => (
                          <span key={theme} className={styles.tag}>
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
