import React from 'react';
import styles from './StyleAnalysis.module.scss';

interface StyleMetrics {
  dialogueVsDescription: {
    dialogue: number;
    description: number;
  };
  vocabularyDiversity: {
    uniqueWords: number;
    richVocabulary: 'Low' | 'Medium' | 'High';
  };
  sentenceStructure: {
    averageLength: number;
    complexity: 'Simple' | 'Moderate' | 'Complex';
  };
  genreConvention: {
    matchPercentage: number;
    keyElements: string[];
  };
}

export const StyleAnalysis: React.FC<{ metrics: StyleMetrics }> = ({ metrics }) => {
  return (
    <div className={styles.container}>
      {/* Dialogue vs Description */}
      <div className={styles.section}>
        <h3>Dialogue vs Description</h3>
        <div className={styles.chart}>
          <div className={styles.barChart}>
            <div
              className={styles.bar}
              style={{ width: `${metrics.dialogueVsDescription.dialogue}%` }}
            >
              Dialogue: {metrics.dialogueVsDescription.dialogue}%
            </div>
            <div
              className={styles.bar}
              style={{ width: `${metrics.dialogueVsDescription.description}%` }}
            >
              Description: {metrics.dialogueVsDescription.description}%
            </div>
          </div>
        </div>
      </div>

      {/* Vocabulary Diversity */}
      <div className={styles.section}>
        <h3>Vocabulary Diversity</h3>
        <div className={styles.metrics}>
          <div className={styles.metric}>
            <div className={styles.label}>Unique Words</div>
            <div className={styles.value}>{metrics.vocabularyDiversity.uniqueWords}</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.label}>Rich Vocabulary</div>
            <div className={styles.value}>{metrics.vocabularyDiversity.richVocabulary}</div>
          </div>
        </div>
      </div>

      {/* Sentence Structure */}
      <div className={styles.section}>
        <h3>Sentence Structure</h3>
        <div className={styles.metrics}>
          <div className={styles.metric}>
            <div className={styles.label}>Average Length</div>
            <div className={styles.value}>{metrics.sentenceStructure.averageLength} words</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.label}>Complexity</div>
            <div className={styles.value}>{metrics.sentenceStructure.complexity}</div>
          </div>
        </div>
      </div>

      {/* Genre Convention Analysis */}
      <div className={styles.section}>
        <h3>Genre Convention Analysis</h3>
        <div className={styles.metrics}>
          <div className={styles.metric}>
            <div className={styles.label}>Genre Match</div>
            <div className={styles.value}>{metrics.genreConvention.matchPercentage}%</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.label}>Key Elements</div>
            <div className={styles.value}>{metrics.genreConvention.keyElements.join(', ')}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
