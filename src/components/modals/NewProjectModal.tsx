import React, { useState } from 'react';
import styles from '@/components/modals/NewProjectModal.module.scss';

export interface ProjectData {
  id: string;
  title: string;
  description?: string;
  createdAt: Date;
}

export interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ProjectData) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {return;}

    const projectData: ProjectData = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim() || undefined,
      createdAt: new Date()
    };

    onSubmit(projectData);
    setTitle('');
    setDescription('');
  };

  if (!isOpen) {return null;}

  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className={styles.modal}>
        <header className={styles.modalHeader}>
          <h2 id="modal-title">Create New Project</h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </header>
        <form onSubmit={handleSubmit} className={styles.modalContent}>
          <div className={styles.formGroup}>
            <label htmlFor="project-title">Project Title</label>
            <input
              id="project-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter project title"
              required
              autoFocus
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="project-description">Description (Optional)</label>
            <textarea
              id="project-description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Enter project description"
              rows={3}
            />
          </div>
          <div className={styles.modalActions}>
            <button type="button" onClick={onClose} className={styles.secondaryButton}>
              Cancel
            </button>
            <button type="submit" className={styles.primaryButton}>
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
