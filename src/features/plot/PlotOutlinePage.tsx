import React, { useState } from 'react';
import { PlotPoint } from '@/features/plot';
import styles from '@/features/plot/PlotOutlinePage.module.scss';

export const PlotOutlinePage: React.FC = () => {
  const [plotPoints] = useState<PlotPoint[]>([
    {
      id: '1',
      title: 'Murder Discovery',
      type: 'setup',
      description:
        'Detective John Smith discovers the first victim, setting the investigation in motion.',
      chapter: 'Chapter 1',
      characters: ['John Smith', 'Sarah Johnson'],
      goals: ['Establish crime scene', 'Identify victim'],
      obstacles: ['Limited visibility at dawn', 'Weather conditions'],
      outcome: 'Crime scene secured, initial evidence collected',
    },
    {
      id: '2',
      title: 'Suspect Revelation',
      type: 'rising-action',
      description:
        'A connection is discovered between the victim and Viktor Petrov.',
      chapter: 'Chapter 2',
      characters: ['Sarah Johnson', 'Viktor Petrov'],
      goals: ['Establish motive', 'Gather evidence'],
      obstacles: ['Limited access to records', 'Suspect uncooperative'],
      outcome: 'Key evidence found linking suspect to victim',
    },
    {
      id: '3',
      title: 'Confrontation',
      type: 'climax',
      description:
        'Final confrontation with the killer at the abandoned warehouse.',
      chapter: 'Chapter 5',
      characters: ['John Smith', 'Sarah Johnson', 'Viktor Petrov'],
      goals: ['Apprehend suspect', 'Prevent another murder'],
      obstacles: ['Hostage situation', 'Time pressure'],
      outcome: 'Suspect arrested, hostage rescued',
    },
  ]);

  return (
    <div className={styles.plotOutlinePage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton}>Add Plot Point</button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.plotOutlineContent}>
        <div className={styles.plotPointsContainer}>
          {plotPoints.map(point => (
            <div
              key={point.id}
              className={`${styles.plotPoint} ${
                styles[point.type.replace('-', '')]
              }`}
            >
              <div className={styles.plotPointHeader}>
                <h3>{point.title}</h3>
                <div className={styles.pointMeta}>
                  <span className={styles.pointChapter}>{point.chapter}</span>
                  <span
                    className={`${styles.pointType} ${
                      styles[point.type.replace('-', '')]
                    }`}
                  >
                    {point.type.replace('-', ' ')}
                  </span>
                </div>
              </div>
              <p className={styles.pointDescription}>{point.description}</p>
              <div className={styles.pointSection}>
                <h4>Characters Involved</h4>
                <div className={styles.characterTags}>
                  {point.characters.map(character => (
                    <span key={character} className={styles.characterTag}>
                      {character}
                    </span>
                  ))}
                </div>
              </div>
              <div className={styles.pointSection}>
                <h4>Goals</h4>
                <ul className={styles.pointList}>
                  {point.goals.map(goal => (
                    <li key={goal}>{goal}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.pointSection}>
                <h4>Obstacles</h4>
                <ul className={styles.pointList}>
                  {point.obstacles.map(obstacle => (
                    <li key={obstacle}>{obstacle}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.pointSection}>
                <h4>Outcome</h4>
                <p className={styles.pointOutcome}>{point.outcome}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
