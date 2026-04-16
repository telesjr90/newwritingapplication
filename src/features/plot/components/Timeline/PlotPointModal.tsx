import { PlotPoint, PlotPointType } from '@/features/plot/types/plot.types';
import React from 'react';
import styles from './PlotPointModal.module.scss';

interface PlotPointModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (plotPoint: PlotPoint) => void;
  plotPoint?: PlotPoint;
}

const defaultPlotPoint: Omit<PlotPoint, 'id' | 'createdAt' | 'updatedAt'> = {
  title: '',
  description: '',
  chapter: 1,
  type: 'PLOT_POINT',
  characters: [],
  location: '',
  impact: 'minor',
  timeframe: '',
  sequence: 1,
  status: 'draft',
};

export const PlotPointModal: React.FC<PlotPointModalProps> = ({
  isOpen,
  onClose,
  onSave,
  plotPoint,
}) => {
  const [formData, setFormData] = React.useState<Omit<PlotPoint, 'id' | 'createdAt' | 'updatedAt'>>(
    plotPoint || defaultPlotPoint
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const newPlotPoint: PlotPoint = {
      id: plotPoint?.id || crypto.randomUUID(),
      ...formData,
      createdAt: plotPoint?.createdAt || now,
      updatedAt: now,
    };
    onSave(newPlotPoint);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{plotPoint ? 'Edit Plot Point' : 'Add Plot Point'}</h2>
          <button onClick={onClose} className={styles.closeButton}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className={styles.modalContent}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
              rows={3}
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="chapter">Chapter</label>
              <input
                id="chapter"
                type="number"
                value={formData.chapter}
                onChange={e =>
                  setFormData(prev => ({ ...prev, chapter: parseInt(e.target.value) }))
                }
                required
                min={1}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="type">Type</label>
              <select
                id="type"
                value={formData.type}
                onChange={e =>
                  setFormData(prev => ({ ...prev, type: e.target.value as PlotPointType }))
                }
                required
              >
                <option value="PLOT_POINT">Plot Point</option>
                <option value="INCITING_INCIDENT">Inciting Incident</option>
                <option value="RISING_ACTION">Rising Action</option>
                <option value="CLIMAX">Climax</option>
                <option value="RESOLUTION">Resolution</option>
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="location">Location</label>
              <input
                id="location"
                type="text"
                value={formData.location}
                onChange={e => setFormData(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="impact">Impact</label>
              <select
                id="impact"
                value={formData.impact}
                onChange={e =>
                  setFormData(prev => ({ ...prev, impact: e.target.value as 'major' | 'minor' }))
                }
                required
              >
                <option value="minor">Minor</option>
                <option value="major">Major</option>
              </select>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="timeframe">Timeframe</label>
            <input
              id="timeframe"
              type="text"
              value={formData.timeframe}
              onChange={e => setFormData(prev => ({ ...prev, timeframe: e.target.value }))}
              placeholder="e.g., 2023-10-15 14:30"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="characters">Characters (comma-separated)</label>
            <input
              id="characters"
              type="text"
              value={formData.characters.join(', ')}
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  characters: e.target.value
                    .split(',')
                    .map(c => c.trim())
                    .filter(Boolean),
                }))
              }
            />
          </div>

          <div className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            <button type="submit" className={styles.saveButton}>
              {plotPoint ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
