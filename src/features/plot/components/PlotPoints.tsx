import React from 'react';
import styles from './PlotPoints.module.scss';

interface PlotPointsProps {
  points: string[];
}

export const PlotPoints: React.FC<PlotPointsProps> = ({ points }) => {
  const [expandedPoint, setExpandedPoint] = React.useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className={styles.plotPoints}>
        <h3>Plot Points</h3>
        <p className={styles.emptyMessage}>
          No significant plot points detected yet. Plot points will be identified based on key
          events and transitions in your story.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.plotPoints}>
      <h3>Plot Points</h3>

      <div className={styles.plotTimeline}>
        {points.map((point, index) => (
          <div
            key={index}
            className={`${styles.plotPoint} ${expandedPoint === index ? styles.expanded : ''}`}
            onClick={() => setExpandedPoint(expandedPoint === index ? null : index)}
          >
            <div className={styles.pointMarker}>
              <div className={styles.markerDot} />
              <div className={styles.markerLine} />
            </div>

            <div className={styles.pointContent}>
              <div className={styles.pointHeader}>
                <span className={styles.pointNumber}>#{index + 1}</span>
                <div className={styles.pointText}>
                  {expandedPoint === index
                    ? point
                    : point.length > 100
                    ? `${point.slice(0, 100)}...`
                    : point}
                </div>
              </div>

              {expandedPoint === index && (
                <div className={styles.pointDetails}>
                  <div className={styles.pointAnalysis}>
                    <div className={styles.analysisItem}>
                      <strong>Type:</strong>
                      <span>
                        {point.toLowerCase().includes('suddenly')
                          ? 'Sudden Event'
                          : point.toLowerCase().includes('realized')
                          ? 'Realization'
                          : point.toLowerCase().includes('decided')
                          ? 'Decision'
                          : point.toLowerCase().includes('finally')
                          ? 'Resolution'
                          : 'Story Development'}
                      </span>
                    </div>

                    <div className={styles.analysisItem}>
                      <strong>Impact:</strong>
                      <span>
                        {index === 0
                          ? 'Opening Event'
                          : index === points.length - 1
                          ? 'Climactic Moment'
                          : 'Plot Development'}
                      </span>
                    </div>
                  </div>

                  <div className={styles.pointSuggestion}>
                    {index === 0
                      ? 'This event sets up your story. Consider how it establishes the tone and introduces key elements.'
                      : index === points.length - 1
                      ? 'This appears to be a significant moment. Consider its impact on the overall narrative arc.'
                      : 'This event moves your story forward. Consider its connection to previous and upcoming events.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.plotInfoFooter}>
        <p>
          Click on any plot point to see detailed analysis and suggestions. Plot points are
          automatically detected based on significant events, decisions, and transitions in your
          story.
        </p>
      </div>
    </div>
  );
};
