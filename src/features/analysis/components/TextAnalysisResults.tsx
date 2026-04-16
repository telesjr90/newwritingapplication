import React from 'react';
import styles from './TextAnalysisResults.module.scss';
import type { AnalysisResult } from './types/analysis';

interface TextAnalysisResultsProps {
  analysis: AnalysisResult | null;
}

export const TextAnalysisResults: React.FC<TextAnalysisResultsProps> = ({ analysis }) => {
  if (!analysis) {
    return (
      <div className={styles.emptyState}>
        <p className={styles.emptyText}>No analysis results available</p>
      </div>
    );
  }

  const {
    styleMetrics,
    readabilityScore,
    toneAnalysis,
    pacingAnalysis,
    genreClassification,
    writingStyle,
    analysis: { insights },
  } = analysis;

  return (
    <div className={styles.resultsContainer}>
      {/* Style Metrics */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Style Metrics</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Word Statistics</h3>
              <ul className={styles.detailsList}>
                <li className={styles.detailItem}>Words: {styleMetrics.wordCount}</li>
                <li className={styles.detailItem}>Sentences: {styleMetrics.sentenceCount}</li>
                <li className={styles.detailItem}>Paragraphs: {styleMetrics.paragraphCount}</li>
              </ul>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Average Lengths</h3>
              <ul className={styles.detailsList}>
                <li className={styles.detailItem}>
                  Word: {styleMetrics.averageWordLength.toFixed(1)} chars
                </li>
                <li className={styles.detailItem}>
                  Sentence: {styleMetrics.averageSentenceLength.toFixed(1)} words
                </li>
                <li className={styles.detailItem}>
                  Paragraph: {styleMetrics.averageParagraphLength.toFixed(1)} sentences
                </li>
              </ul>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Linguistic Features</h3>
              <ul className={styles.detailsList}>
                <li className={styles.detailItem}>
                  Passive Voice: {(styleMetrics.linguisticFeatures.passiveVoice * 100).toFixed(1)}%
                </li>
                <li className={styles.detailItem}>
                  Adverb Usage: {(styleMetrics.linguisticFeatures.adverbUsage * 100).toFixed(1)}%
                </li>
                <li className={styles.detailItem}>
                  Complex Words: {(styleMetrics.linguisticFeatures.complexWords * 100).toFixed(1)}%
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Readability */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Readability</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Scores</h3>
              <ul className={styles.detailsList}>
                <li className={styles.detailItem}>
                  <span>Flesch-Kincaid:</span>
                  <span>{readabilityScore.fleschKincaid.grade}</span>
                </li>
                <li className={styles.detailItem}>
                  <span>Gunning Fog:</span>
                  <span>{readabilityScore.gunningFog.grade}</span>
                </li>
                <li className={styles.detailItem}>
                  <span>SMOG:</span>
                  <span>{readabilityScore.smog.grade}</span>
                </li>
              </ul>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Overall</h3>
              <div className={styles.statValue}>{readabilityScore.overallScore}</div>
              <p className={styles.detailDescription}>
                Target Audience: {readabilityScore.targetAudience}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tone Analysis */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Tone Analysis</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Overall Tone</h3>
              <div className={styles.detailHeader}>
                <span className={styles.detailTitle}>{toneAnalysis.overall.primary}</span>
                <div className={styles.detailValue}>
                  {toneAnalysis.overall.secondary.join(', ')}
                </div>
              </div>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Emotional Arcs</h3>
              <div className={styles.detailsList}>
                {toneAnalysis.emotionalArcs.map((arc, index) => (
                  <div key={index} className={styles.detailItem}>
                    <span>{arc.type}</span>
                    <span>{(arc.confidence * 100).toFixed(1)}% confidence</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pacing Analysis */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Pacing Analysis</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Overall Pacing</h3>
              <div className={styles.detailsList}>
                <div className={styles.detailItem}>
                  <span>Rating:</span>
                  <span>{pacingAnalysis.overall.rating}</span>
                </div>
                <div className={styles.detailItem}>
                  <span>Consistency:</span>
                  <span>{(pacingAnalysis.overall.consistency * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Rhythm</h3>
              <div className={styles.detailsList}>
                <div className={styles.detailItem}>
                  <span>Pattern:</span>
                  <span>{pacingAnalysis.rhythm.pattern}</span>
                </div>
                <div className={styles.detailItem}>
                  <span>Effectiveness:</span>
                  <span>{(pacingAnalysis.rhythm.effectiveness * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Genre Classification */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Genre Analysis</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Primary Genre</h3>
              <div className={styles.detailHeader}>
                <span className={styles.detailTitle}>{genreClassification.primary.genre}</span>
                <span className={styles.detailValue}>
                  {(genreClassification.primary.confidence * 100).toFixed(1)}% confidence
                </span>
              </div>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Secondary Genres</h3>
              <div className={styles.detailsList}>
                {genreClassification.secondary.map((genre, index) => (
                  <div key={index} className={styles.detailItem}>
                    <span>{genre.genre}</span>
                    <span className={styles.detailValue}>
                      {(genre.confidence * 100).toFixed(1)}% confidence
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Writing Style */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Writing Style</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Style Fingerprint</h3>
              <div className={styles.detailsList}>
                <div className={styles.detailItem}>
                  <span>Uniqueness:</span>
                  <span>{(writingStyle.fingerprint.uniqueness * 100).toFixed(1)}%</span>
                </div>
                <div className={styles.detailItem}>
                  <span>Consistency:</span>
                  <span>{(writingStyle.fingerprint.consistency * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
            <div className={styles.statItem}>
              <h3 className={styles.statLabel}>Distinctiveness</h3>
              <div className={styles.detailsList}>
                <div className={styles.detailItem}>
                  <span>Score:</span>
                  <span>{(writingStyle.distinctiveness.score * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analysis Insights */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <h2 className={styles.summaryTitle}>Analysis Insights</h2>
        </div>
        <div className={styles.summaryContent}>
          <div className={styles.summaryStats}>
            {insights.map((insight, index) => (
              <div key={index} className={styles.statItem}>
                <h3 className={styles.statLabel}>{insight.title}</h3>
                <div className={styles.detailHeader}>
                  <span className={styles.detailTitle}>{insight.category}</span>
                  <p className={styles.detailDescription}>{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
