import classNames from 'classnames';
import React, { useEffect, useState } from 'react';
import { useNarrativeAnalysis } from '@/features/analysis/components/hooks/useNarrativeAnalysis';
import {
  CharacterJourney,
  ConsistencyIssue,
  StoryPoint,
  Theme,
  Throughline,
} from '@/features/analysis/components/types/narrative-analysis';
import styles from 'NarrativeAnalysis.module.scss';

interface NarrativeAnalysisProps {
  text: string;
  onClose?: () => void;
}

export const NarrativeAnalysis: React.FC<NarrativeAnalysisProps> = ({
  text,
  onClose,
}) => {
  const {
    storyPoints,
    characterJourneys,
    throughlines,
    themes,
    consistency,
    status,
    error,
    analyzeNarrative,
  } = useNarrativeAnalysis();

  const [selectedStoryPoint, setSelectedStoryPoint] =
    useState<StoryPoint | null>(null);
  const [selectedJourney, setSelectedJourney] =
    useState<CharacterJourney | null>(null);
  const [selectedThroughline, setSelectedThroughline] =
    useState<Throughline | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<ConsistencyIssue | null>(
    null
  );

  useEffect(() => {
    if (text) {
      analyzeNarrative(text);
    }
  }, [text, analyzeNarrative]);

  if (status === 'loading') {
    return (
      <div className={classNames(styles.container, styles.loading)}>
        <div className={styles.spinner} />
        <p>Analyzing narrative structure...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={classNames(styles.container, styles.error)}>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Narrative Analysis</h2>
        {onClose && (
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        )}
      </div>

      <div className={styles.content}>
        <section className={styles.section}>
          <h3 className={styles.title}>Key Story Points</h3>
          <div className={styles.pointsGrid}>
            {storyPoints.map(point => (
              <div
                key={point.id}
                className={classNames(styles.pointCard, {
                  [styles.selected]: selectedStoryPoint?.id === point.id,
                })}
                onClick={() =>
                  setSelectedStoryPoint(
                    selectedStoryPoint?.id === point.id ? null : point
                  )
                }
              >
                <h4>{point.type}</h4>
                <p>{point.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.title}>Character Journeys</h3>
          <div className={styles.journeysList}>
            {characterJourneys.map(journey => (
              <div
                key={journey.characterId}
                className={classNames(styles.journeyItem, {
                  [styles.selected]:
                    selectedJourney?.characterId === journey.characterId,
                })}
                onClick={() =>
                  setSelectedJourney(
                    selectedJourney?.characterId === journey.characterId
                      ? null
                      : journey
                  )
                }
              >
                <h4>{journey.characterName}</h4>
                <div className={styles.journeyTimeline}>
                  {journey.states.map(state => (
                    <div
                      key={state.id}
                      className={styles.journeyState}
                      style={{ left: `${state.position * 100}%` }}
                    >
                      <div className={styles.stateDot} />
                      <div className={styles.stateLabel}>{state.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.title}>Throughlines</h3>
          <div className={styles.throughlinesList}>
            {throughlines.map(throughline => (
              <div
                key={throughline.id}
                className={classNames(styles.throughlineItem, {
                  [styles.selected]: selectedThroughline?.id === throughline.id,
                })}
                onClick={() =>
                  setSelectedThroughline(
                    selectedThroughline?.id === throughline.id
                      ? null
                      : throughline
                  )
                }
              >
                <h4>{throughline.name}</h4>
                <div className={styles.throughlineProgression}>
                  {throughline.milestones.map(milestone => (
                    <div
                      key={milestone.id}
                      className={styles.milestone}
                      style={{ left: `${milestone.position * 100}%` }}
                    >
                      <div className={styles.milestoneDot} />
                      <div className={styles.milestoneLabel}>
                        {milestone.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.title}>Themes</h3>
          <div className={styles.themesGrid}>
            {themes.map(theme => (
              <div
                key={theme.id}
                className={classNames(styles.themeCard, {
                  [styles.selected]: selectedTheme?.id === theme.id,
                })}
                onClick={() =>
                  setSelectedTheme(
                    selectedTheme?.id === theme.id ? null : theme
                  )
                }
              >
                <h4>{theme.name}</h4>
                <div className={styles.themeOccurrences}>
                  {theme.occurrences.map(occurrence => (
                    <div key={occurrence.id} className={styles.occurrence}>
                      <span className={styles.occurrenceType}>
                        {occurrence.type}
                      </span>
                      <span className={styles.occurrenceStrength}>
                        {occurrence.strength}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.title}>Consistency Analysis</h3>
          <div className={styles.issuesList}>
            {consistency.map(issue => (
              <div
                key={issue.id}
                className={classNames(
                  styles.issueItem,
                  styles[issue.severity],
                  {
                    [styles.selected]: selectedIssue?.id === issue.id,
                  }
                )}
                onClick={() =>
                  setSelectedIssue(
                    selectedIssue?.id === issue.id ? null : issue
                  )
                }
              >
                <div className={styles.issueHeader}>
                  <h4>{issue.title}</h4>
                  <span className={styles.severity}>{issue.severity}</span>
                </div>
                <p>{issue.description}</p>
                <div className={styles.issueLocations}>
                  {issue.locations.map(location => (
                    <span key={location} className={styles.location}>
                      {location}
                    </span>
                  ))}
                </div>
                {issue.suggestions && (
                  <div className={styles.issueSuggestions}>
                    <h5>Suggestions</h5>
                    <ul>
                      {issue.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
