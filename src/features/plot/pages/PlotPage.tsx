import { PlotStructure } from '@/features/analysis/components/PlotStructure';
import { PlotOutline } from '@/features/plot/components/PlotOutline/PlotOutline';
import { PlotTimeline } from '@/features/plot/components/Timeline/PlotTimeline';
import { PlotPoint } from '@/features/plot/types/plot.types';
import React from 'react';
import styles from './PlotPage.module.scss';

export const PlotPage: React.FC = () => {
  const [plotPoints, setPlotPoints] = React.useState<PlotPoint[]>([
    {
      id: '1',
      title: 'Opening Scene',
      description: 'Introduce main character and setting',
      chapter: 1,
      type: 'setup',
    },
    {
      id: '2',
      title: 'Inciting Incident',
      description: 'Event that sets the story in motion',
      chapter: 2,
      type: 'conflict',
    },
    {
      id: '3',
      title: 'First Plot Point',
      description: 'Character makes a decision that propels the story forward',
      chapter: 3,
      type: 'rising-action',
    },
  ]);

  const handlePlotPointClick = (point: PlotPoint) => {
    // Handle plot point selection
    console.log('Selected plot point:', point);
  };

  return (
    <div className={styles.plotPage}>
      <div className={styles.header}>
        <h1>Plot Structure</h1>
        <div className={styles.actions}>
          <button className={styles.actionButton}>Add Plot Point</button>
          <button className={styles.actionButton}>Export Plot</button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.plotOutlineSection}>
          <PlotOutline plotPoints={plotPoints} onPlotPointClick={handlePlotPointClick} />
        </div>

        <div className={styles.timelineSection}>
          <PlotTimeline plotPoints={plotPoints} onPointClick={handlePlotPointClick} />
        </div>

        <div className={styles.structureSection}>
          <PlotStructure />
        </div>
      </div>
    </div>
  );
};
