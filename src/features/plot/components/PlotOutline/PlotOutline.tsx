import React from 'react';
import { usePlotAnalysis } from '@/features/plot/hooks/usePlotAnalysis';
import { PlotPoint } from '@/features/plot/types/plot.types';
import styles from '@/features/plot/components/PlotOutline/PlotOutline.module.scss';

interface PlotOutlineProps {
  plotPoints: PlotPoint[];
  onPlotPointClick: (point: PlotPoint) => void;
}

export const PlotOutline: React.FC<PlotOutlineProps> = ({
  plotPoints,
  onPlotPointClick,
}) => {
  const { analyzePlot } = usePlotAnalysis();

  return (
    <div className={styles.plotOutline}>
      <h2>Plot Outline</h2>
      <div className={styles.plotPoints}>
        {plotPoints.map((point) => (
          <div
            key={point.id}
            className={styles.plotPoint}
            onClick={() => onPlotPointClick(point)}
          >
            <h3>{point.title}</h3>
            <p>{point.description}</p>
            <div className={styles.metadata}>
              <span>Chapter: {point.chapter}</span>
              <span>Type: {point.type}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
