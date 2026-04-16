import React, { useState } from 'react';
import { PlotPoint } from '@/features/plot/types/plot.types';
import { PlotPointModal } from '@/features/plot/components/PlotPoints/PlotPointModal';
import styles from '@/features/plot/components/PlotPoints/PlotPoints.module.scss';

interface PlotPointsPanelProps {
  plotPoints: PlotPoint[];
  onAddPoint: (point: PlotPoint) => void;
  onEditPoint: (point: PlotPoint) => void;
  onDeletePoint: (pointId: string) => void;
}

export const PlotPointsPanel: React.FC<PlotPointsPanelProps> = ({
  plotPoints,
  onAddPoint,
  onEditPoint,
  onDeletePoint,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<PlotPoint | null>(null);

  const handleAddClick = () => {
    setSelectedPoint(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (point: PlotPoint) => {
    setSelectedPoint(point);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedPoint(null);
  };

  const handleModalSave = (point: PlotPoint) => {
    if (selectedPoint) {
      onEditPoint(point);
    } else {
      onAddPoint(point);
    }
    handleModalClose();
  };

  return (
    <div className={styles.plotPointsPanel}>
      <div className={styles.header}>
        <h2>Plot Points</h2>
        <button onClick={handleAddClick}>Add Point</button>
      </div>
      <div className={styles.pointsList}>
        {plotPoints.map((point) => (
          <div key={point.id} className={styles.pointItem}>
            <div className={styles.pointContent}>
              <h3>{point.title}</h3>
              <p>{point.description}</p>
            </div>
            <div className={styles.pointActions}>
              <button onClick={() => handleEditClick(point)}>Edit</button>
              <button onClick={() => onDeletePoint(point.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      {isModalOpen && (
        <PlotPointModal
          point={selectedPoint}
          onSave={handleModalSave}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};
