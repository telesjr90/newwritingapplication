import React from 'react';
import styles from './EditorStats.module.scss';

interface EditorStatsProps {
  stats: {
    words: number;
    sentences: number;
    paragraphs: number;
    readability: {
      grade: number;
      level: string;
    };
    sentiment: number;
    complexity: number;
    emotions: Array<{
      type: string;
      score: number;
    }>;
    themes: string[];
    entities: string[];
    keywords: string[];
  };
}

export const EditorStats: React.FC<EditorStatsProps> = ({ stats }) => {
  return (
    <div className={styles.statsContainer}>
      <section className={styles.section}>
        <h3>Basic Stats</h3>
        <div className={styles.stat}>
          <label>Words:</label>
          <span>{stats.words}</span>
        </div>
        <div className={styles.stat}>
          <label>Sentences:</label>
          <span>{stats.sentences}</span>
        </div>
        <div className={styles.stat}>
          <label>Paragraphs:</label>
          <span>{stats.paragraphs}</span>
        </div>
      </section>

      <section className={styles.section}>
        <h3>Analysis</h3>
        <div className={styles.stat}>
          <label>Readability:</label>
          <span>
            {stats.readability.level} ({stats.readability.grade})
          </span>
        </div>
        <div className={styles.stat}>
          <label>Sentiment:</label>
          <div className={styles.progressBar}>
            <div
              className={styles.progress}
              style={{
                width: `${stats.sentiment}%`,
                backgroundColor: getSentimentColor(stats.sentiment),
              }}
            />
          </div>
        </div>
        <div className={styles.stat}>
          <label>Complexity:</label>
          <div className={styles.progressBar}>
            <div className={styles.progress} style={{ width: `${stats.complexity}%` }} />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h3>Emotions</h3>
        <div className={styles.emotions}>
          {stats.emotions.map((emotion, index) => (
            <div key={index} className={styles.emotion}>
              <label>{emotion.type}:</label>
              <div className={styles.progressBar}>
                <div className={styles.progress} style={{ width: `${emotion.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3>Themes</h3>
        <div className={styles.tags}>
          {stats.themes.map((theme, index) => (
            <span key={index} className={styles.tag}>
              {theme}
            </span>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3>Key Entities</h3>
        <div className={styles.tags}>
          {stats.entities.map((entity, index) => (
            <span key={index} className={styles.tag}>
              {entity}
            </span>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3>Keywords</h3>
        <div className={styles.tags}>
          {stats.keywords.map((keyword, index) => (
            <span key={index} className={styles.tag}>
              {keyword}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};

function getSentimentColor(sentiment: number): string {
  if (sentiment >= 75) {
    return '#4caf50';
  } // Very positive - Green
  if (sentiment >= 60) {
    return '#8bc34a';
  } // Positive - Light green
  if (sentiment >= 40) {
    return '#ffc107';
  } // Neutral - Yellow
  if (sentiment >= 25) {
    return '#ff9800';
  } // Negative - Orange
  return '#f44336'; // Very negative - Red
}

export default EditorStats;
