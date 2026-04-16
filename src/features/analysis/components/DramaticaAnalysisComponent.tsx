import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { performAnalysis } from '@/features/analysis/components/features/analysisSlice';
import type { AppDispatch, RootState } from '@/features/analysis/components/store';
import type { AnalysisResult } from '@/features/analysis/components/types/analysis';
import styles from 'DramaticaAnalysis.module.scss';

interface DramaticaAnalysisProps {
  /** Callback function called when analysis is complete */
  onAnalysisComplete?: (result: AnalysisResult) => void;
  /** Callback function called when an error occurs */
  onError?: (error: Error) => void;
  /** Optional className for styling */
  className?: string;
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  headingLevel?: 'h2' | 'h3' | 'h4';
}

interface ListSectionProps {
  items: string[];
  color?: 'blue' | 'green' | 'red' | 'purple' | 'yellow';
  label?: string;
}

const LoadingSpinner: React.FC = () => (
  <div
    className={styles.loadingContainer}
    role="status"
    aria-label="Loading analysis"
  >
    <div className={styles.spinner} />
    <span className={styles.loadingText}>Analyzing your story...</span>
  </div>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
  <div
    className={styles.errorContainer}
    role="alert"
    aria-live="polite"
  >
    <h2 className={styles.errorTitle}>Analysis Error</h2>
    <p className={styles.errorMessage}>{message}</p>
  </div>
);

const Section: React.FC<SectionProps> = ({
  title,
  children,
  className = '',
  headingLevel: HeadingTag = 'h3'
}) => (
  <section
    className={`${styles.section} ${className}`}
    aria-labelledby={`section-${title.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <HeadingTag
      id={`section-${title.toLowerCase().replace(/\s+/g, '-')}`}
      className={styles.sectionTitle}
    >
      {title}
    </HeadingTag>
    {children}
  </section>
);

const ListSection: React.FC<ListSectionProps> = ({
  items,
  color = 'blue',
  label
}) => (
  <ul
    className={`${styles.list} ${styles[`list${color.charAt(0).toUpperCase()}${color.slice(1)}`]}`}
    aria-label={label}
  >
    {items.map((item, index) => (
      <li
        key={index}
        className={styles.listItem}
      >
        {item}
      </li>
    ))}
  </ul>
);

export const DramaticaAnalysisComponent: React.FC<DramaticaAnalysisProps> = ({
  onAnalysisComplete,
  onError,
  className = ''
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { result, loading, error } = useSelector((state: RootState) => state.analysis);

  React.useEffect(() => {
    const performInitialAnalysis = async () => {
      try {
        const resultAction = await dispatch(performAnalysis());
        if (performAnalysis.fulfilled.match(resultAction)) {
          onAnalysisComplete?.(resultAction.payload);
        } else if (performAnalysis.rejected.match(resultAction)) {
          onError?.(new Error(resultAction.payload ?? 'Analysis failed'));
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Analysis failed');
        onError?.(error);
      }
    };

    performInitialAnalysis();
  }, [dispatch, onAnalysisComplete, onError]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!result) {
    return null;
  }

  return (
    <div
      className={`${styles.container} ${className}`}
      role="region"
      aria-label="Dramatica Analysis Results"
    >
      <h2 className={styles.mainTitle}>Dramatica Analysis Results</h2>

      <Section title="Story Throughlines" headingLevel="h3">
        <div className={styles.throughlinesGrid}>
          <div className={`${styles.throughline} ${styles.throughlineMain}`}>
            <h4 className={styles.throughlineTitle}>Main Character</h4>
            <p className={styles.throughlineContent}>{result.throughlines.mainCharacter}</p>
          </div>
          <div className={`${styles.throughline} ${styles.throughlineImpact}`}>
            <h4 className={styles.throughlineTitle}>Impact Character</h4>
            <p className={styles.throughlineContent}>{result.throughlines.impactCharacter}</p>
          </div>
          <div className={`${styles.throughline} ${styles.throughlineRelationship}`}>
            <h4 className={styles.throughlineTitle}>Relationship</h4>
            <p className={styles.throughlineContent}>{result.throughlines.relationship}</p>
          </div>
          <div className={`${styles.throughline} ${styles.throughlineOverall}`}>
            <h4 className={styles.throughlineTitle}>Overall Story</h4>
            <p className={styles.throughlineContent}>{result.throughlines.overallStory}</p>
          </div>
        </div>
      </Section>

      <Section title="Themes" headingLevel="h3">
        <div className={styles.themeSection}>
          <div className={styles.mainTheme}>
            <h4 className={styles.themeTitle}>Main Theme</h4>
            <p className={styles.themeContent}>{result.themes.mainTheme}</p>
          </div>
          <div className={styles.subThemes}>
            <h4 className={styles.themeTitle}>Sub Themes</h4>
            <ListSection
              items={result.themes.subThemes}
              color="purple"
              label="List of sub themes"
            />
          </div>
        </div>
      </Section>

      <Section title="Belief System" headingLevel="h3">
        <div className={styles.beliefSystem}>
          <div className={styles.coreBelief}>
            <h4 className={styles.beliefTitle}>Core Belief</h4>
            <p className={styles.beliefContent}>{result.beliefs.core}</p>
          </div>
          <div className={styles.supportingBeliefs}>
            <h4 className={styles.beliefTitle}>Supporting Beliefs</h4>
            <ListSection
              items={result.beliefs.supporting}
              color="green"
              label="List of supporting beliefs"
            />
          </div>
          <div className={styles.conflictingBeliefs}>
            <h4 className={styles.beliefTitle}>Conflicting Beliefs</h4>
            <ListSection
              items={result.beliefs.conflicting}
              color="red"
              label="List of conflicting beliefs"
            />
          </div>
        </div>
      </Section>

      <Section title="Story Progression" headingLevel="h3">
        <div className={styles.progression}>
          <div className={styles.currentStage}>
            <h4 className={styles.progressionTitle}>Current Stage</h4>
            <p className={styles.progressionContent}>{result.progression.stage}</p>
          </div>
          <div className={styles.nextSteps}>
            <h4 className={styles.progressionTitle}>Next Steps</h4>
            <ListSection
              items={result.progression.nextSteps}
              color="blue"
              label="List of next steps"
            />
          </div>
          <div className={styles.recommendations}>
            <h4 className={styles.progressionTitle}>Recommendations</h4>
            <ListSection
              items={result.progression.recommendations}
              color="yellow"
              label="List of recommendations"
            />
          </div>
        </div>
      </Section>

      <Section title="Analysis Summary" headingLevel="h3">
        <div className={styles.analysisGrid}>
          <div className={styles.strengths}>
            <h4 className={styles.analysisTitle}>Strengths</h4>
            <ListSection
              items={result.analysis.strengths}
              color="green"
              label="List of story strengths"
            />
          </div>
          <div className={styles.weaknesses}>
            <h4 className={styles.analysisTitle}>Areas for Improvement</h4>
            <ListSection
              items={result.analysis.weaknesses}
              color="red"
              label="List of areas for improvement"
            />
          </div>
          <div className={styles.opportunities}>
            <h4 className={styles.analysisTitle}>Opportunities</h4>
            <ListSection
              items={result.analysis.opportunities}
              color="blue"
              label="List of opportunities"
            />
          </div>
        </div>
      </Section>
    </div>
  );
};
