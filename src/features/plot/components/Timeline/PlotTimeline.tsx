import React from 'react';
import { PlotPoint } from '@/features/plot/types/plot.types';
import styles from '@/features/plot/components/Timeline/PlotTimeline.module.scss';

interface PlotTimelineProps {
  plotPoints: PlotPoint[];
  onPointClick: (point: PlotPoint) => void;
}

export const PlotTimeline: React.FC<PlotTimelineProps> = ({
  plotPoints,
  onPointClick,
}) => {
  const sortedPoints = [...plotPoints].sort((a, b) => a.chapter - b.chapter);

  return (
    <div className={styles.timeline}>
      <div className={styles.timelineHeader}>
        <h2>Plot Timeline</h2>
      </div>
      <div className={styles.timelineContent}>
        {sortedPoints.map((point, index) => (
          <div
            key={point.id}
            className={styles.timelinePoint}
            onClick={() => onPointClick(point)}
          >
            <div className={styles.timelineConnector}>
              <div className={styles.line} />
              <div className={styles.dot} />
            </div>
            <div className={styles.timelineCard}>
              <div className={styles.chapter}>Chapter {point.chapter}</div>
              <h3>{point.title}</h3>
              <p>{point.description}</p>
              <div className={styles.metadata}>
                <span className={styles.type}>{point.type}</span>
                {point.impact && (
                  <span className={styles.impact}>
                    Impact: {point.impact}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
