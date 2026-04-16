import React from 'react';
import styles from './PlotStructure.module.scss';

interface PlotPoint {
  id: string;
  title: string;
  description: string;
  act: 1 | 2 | 3;
  type: 'setup' | 'conflict' | 'rising-action' | 'climax' | 'resolution';
  position: number; // 0-100 percentage position in the act
}

interface Act {
  number: 1 | 2 | 3;
  title: string;
  description: string;
  plotPoints: PlotPoint[];
}

export const PlotStructure: React.FC = () => {
  const [acts] = React.useState<Act[]>([
    {
      number: 1,
      title: 'Act I: Setup',
      description: 'Introduce the main characters, setting, and central conflict',
      plotPoints: [
        {
          id: '1',
          title: 'Opening Scene',
          description: 'Establish the normal world and introduce protagonist',
          act: 1,
          type: 'setup',
          position: 0,
        },
        {
          id: '2',
          title: 'Inciting Incident',
          description: 'Event that disrupts the normal world',
          act: 1,
          type: 'conflict',
          position: 75,
        },
      ],
    },
    {
      number: 2,
      title: 'Act II: Confrontation',
      description: 'Develop conflicts and raise the stakes',
      plotPoints: [
        {
          id: '3',
          title: 'First Plot Point',
          description: 'Protagonist commits to the journey',
          act: 2,
          type: 'rising-action',
          position: 25,
        },
        {
          id: '4',
          title: 'Midpoint',
          description: 'Major twist or revelation that raises the stakes',
          act: 2,
          type: 'rising-action',
          position: 50,
        },
      ],
    },
    {
      number: 3,
      title: 'Act III: Resolution',
      description: 'Climax and resolution of the story',
      plotPoints: [
        {
          id: '5',
          title: 'Climax',
          description: 'Final confrontation and highest point of tension',
          act: 3,
          type: 'climax',
          position: 60,
        },
        {
          id: '6',
          title: 'Resolution',
          description: 'Wrap up loose ends and show the new normal',
          act: 3,
          type: 'resolution',
          position: 90,
        },
      ],
    },
  ]);

  return (
    <div className={styles.plotStructure}>
      <div className={styles.structureHeader}>
        <h2>Three-Act Structure</h2>
        <p>Visualize your story's key plot points across the three acts</p>
      </div>

      <div className={styles.acts}>
        {acts.map(act => (
          <div key={act.number} className={styles.act}>
            <div className={styles.actHeader}>
              <h3>{act.title}</h3>
              <p>{act.description}</p>
            </div>

            <div className={styles.actContent}>
              <div className={styles.actTimeline}>
                {act.plotPoints.map(point => (
                  <div
                    key={point.id}
                    className={`${styles.plotPoint} ${styles[point.type]}`}
                    style={{ left: `${point.position}%` }}
                  >
                    <div className={styles.plotPointMarker} />
                    <div className={styles.plotPointContent}>
                      <h4>{point.title}</h4>
                      <p>{point.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
