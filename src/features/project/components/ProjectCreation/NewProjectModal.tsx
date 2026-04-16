import { Project } from '@/features/project/types';
import { ProjectService } from '@/services/project/ProjectService';
import { Button, Dialog, DialogContent, DialogTitle, TextField } from '@mui/material';
import React, { useState } from 'react';
import styles from './NewProjectModal.module.scss';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (project: Project) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (!title.trim()) {
        setError('Project title is required');
        return;
      }

      const project = await ProjectService.createProject({
        title: title.trim(),
        synopsis: synopsis.trim(),
        metadata: {
          type: 'novel',
          genre: '',
          targetAudience: '',
          exportPreferences: {},
        },
      });

      // Refresh the projects list
      await ProjectService.getProjects();

      onSubmit(project);
      setTitle('');
      setSynopsis('');
      onClose();
    } catch (err) {
      setError('Failed to create project. Please try again.');
      console.error('Error creating project:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="new-project-title"
      disableEnforceFocus={false}
      disableAutoFocus={false}
      disableRestoreFocus={false}
    >
      <DialogTitle id="new-project-title">Create New Project</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit} className={styles.form}>
          <TextField
            autoFocus
            label="Project Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            fullWidth
            variant="outlined"
            className={styles.textField}
            error={!!error}
            helperText={error}
            inputProps={{
              'aria-label': 'Project title',
              'aria-required': 'true',
            }}
            disabled={isSubmitting}
          />
          <TextField
            label="Synopsis"
            value={synopsis}
            onChange={e => setSynopsis(e.target.value)}
            multiline
            rows={4}
            fullWidth
            variant="outlined"
            className={styles.textField}
            inputProps={{
              'aria-label': 'Project synopsis',
            }}
            disabled={isSubmitting}
          />
          <div className={styles.actions}>
            <Button onClick={onClose} variant="outlined" disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
