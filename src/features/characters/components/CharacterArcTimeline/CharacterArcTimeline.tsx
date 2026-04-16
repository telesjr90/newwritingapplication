import React from 'react';
import type { CharacterArcTimelineProps } from '@/features/characters/types';
import styles from '@/features/characters/components/CharacterArcTimeline/CharacterArcTimeline.module.scss';

export const CharacterArcTimeline: React.FC<CharacterArcTimelineProps> = ({
  arcs,
  onArcClick,
  onStageClick,
}) => {
  return (
    <div className={styles.timeline}>
      {arcs.map(arc => (
        <div
          key={arc.id}
          className={styles.arc}
          onClick={() => onArcClick?.(arc)}
        >
          <div className={styles.arcHeader}>
            <h3>{arc.name}</h3>
            <span className={styles.chapterRange}>
              Ch. {arc.chapterRange.start} - {arc.chapterRange.end}
            </span>
          </div>
          <p className={styles.arcDescription}>{arc.description}</p>
          <div className={styles.stages}>
            {arc.stages.map(stage => (
              <div
                key={stage.id}
                className={`${styles.stage} ${stage.completed ? styles.completed : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onStageClick?.(stage, arc);
                }}
              >
                <div className={styles.stageHeader}>
                  <h4>{stage.name}</h4>
                  <span className={styles.chapter}>Ch. {stage.chapter}</span>
                </div>
                <p className={styles.stageDescription}>{stage.description}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
