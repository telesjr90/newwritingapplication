import React from 'react';
import Button from '@/features/analysis/components/common/Button';
import styles from 'TextAnalysis.module.scss';

interface TextAnalysisProps {
  content: string;
  onAnalyze: () => void;
  onContentChange: (content: string) => void;
  isAnalyzing?: boolean;
  analysisResults?: any;
  onClose?: () => void;
}

export const TextAnalysis: React.FC<TextAnalysisProps> = ({
  content,
  onAnalyze,
  onContentChange,
  isAnalyzing = false,
  analysisResults,
  onClose,
}) => {
  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(event.target.value);
  };

  if (isAnalyzing) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Analyzing text...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Text Analysis</h2>
        {onClose && (
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        )}
      </div>

      <div className={styles.content}>
        {/* Input Section */}
        <section className={styles.section}>
          <textarea
            value={content}
            onChange={handleTextChange}
            placeholder="Enter your text here..."
            disabled={isAnalyzing}
          />
          <div className={styles.buttonContainer}>
            <Button
              variant="primary"
              onClick={onAnalyze}
              loading={isAnalyzing}
              disabled={!content.trim()}
            >
              Analyze Text
            </Button>
          </div>
        </section>

        {/* Analysis Results */}
        {analysisResults && (
          <>
            {/* Style Metrics */}
            <section className={styles.section}>
              <h3>Style Metrics</h3>
              <div className={styles.metricsGrid}>
                <div className={styles.metric}>
                  <label>Word Count</label>
                  <span>{analysisResults.styleMetrics.wordCount}</span>
                </div>
                <div className={styles.metric}>
                  <label>Sentence Count</label>
                  <span>{analysisResults.styleMetrics.sentenceCount}</span>
                </div>
                <div className={styles.metric}>
                  <label>Paragraph Count</label>
                  <span>{analysisResults.styleMetrics.paragraphCount}</span>
                </div>
              </div>

              <h4>Linguistic Features</h4>
              <div className={styles.linguisticFeatures}>
                <ul>
                  <li>
                    <span>Passive Voice</span>
                    <span>
                      {(
                        analysisResults.styleMetrics.linguisticFeatures
                          .passiveVoice * 100
                      ).toFixed(1)}
                      %
                    </span>
                  </li>
                  <li>
                    <span>Adverb Usage</span>
                    <span>
                      {(
                        analysisResults.styleMetrics.linguisticFeatures
                          .adverbUsage * 100
                      ).toFixed(1)}
                      %
                    </span>
                  </li>
                  <li>
                    <span>Complex Words</span>
                    <span>
                      {(
                        analysisResults.styleMetrics.linguisticFeatures
                          .complexWords * 100
                      ).toFixed(1)}
                      %
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* Readability */}
            <section className={styles.section}>
              <h3>Readability</h3>
              <div className={styles.readabilityScores}>
                <div className={styles.scoreItem}>
                  <div className={styles.scoreValue}>
                    {analysisResults.readabilityScore.overallScore}
                  </div>
                  <div className={styles.scoreLabel}>Overall Score</div>
                </div>
                <div className={styles.scoreDetails}>
                  <div className={styles.scoreRow}>
                    <span>Flesch-Kincaid</span>
                    <span>
                      {analysisResults.readabilityScore.fleschKincaid.grade}
                    </span>
                  </div>
                  <div className={styles.scoreRow}>
                    <span>Gunning Fog</span>
                    <span>
                      {analysisResults.readabilityScore.gunningFog.grade}
                    </span>
                  </div>
                  <div className={styles.scoreRow}>
                    <span>SMOG</span>
                    <span>{analysisResults.readabilityScore.smog.grade}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Tone Analysis */}
            <section className={styles.section}>
              <h3>Tone Analysis</h3>
              <div className={styles.toneOverview}>
                <div className={styles.primaryTone}>
                  <span>{analysisResults.toneAnalysis.overall.primary}</span>
                  <div className={styles.confidence}>
                    {(
                      analysisResults.toneAnalysis.overall.confidence * 100
                    ).toFixed(1)}
                    % confidence
                  </div>
                </div>
                <div className={styles.secondaryTones}>
                  <ul>
                    {analysisResults.toneAnalysis.overall.secondary.map(
                      (tone: string, index: number) => (
                        <li key={index}>{tone}</li>
                      )
                    )}
                  </ul>
                </div>
              </div>

              <h4>Emotional Arcs</h4>
              <div className={styles.emotionalArcs}>
                <ul>
                  {analysisResults.toneAnalysis.emotionalArcs.map(
                    (arc: any, index: number) => (
                      <li key={index}>
                        <span>{arc.type}</span>
                        <span>
                          {(arc.confidence * 100).toFixed(1)}% confidence
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </section>

            {/* Suggestions */}
            <section className={styles.section}>
              <h3>Suggestions</h3>
              <div className={styles.suggestions}>
                <ul>
                  {analysisResults.suggestions.map(
                    (suggestion: any, index: number) => (
                      <li key={index}>
                        <div className={styles.suggestionIssue}>
                          {suggestion.issue}
                        </div>
                        <div className={styles.suggestionRecommendation}>
                          {suggestion.recommendation}
                        </div>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
