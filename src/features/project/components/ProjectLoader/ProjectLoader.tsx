import { CircularProgress } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { ProjectManager } from '@/features/project/components/ProjectLoader/services/storage/projectManager';
import { Project } from '@/features/project/components/ProjectLoader/types';
import styles from '@/features/project/components/ProjectLoader/ProjectLoader.module.scss';

interface ProjectLoaderProps {
  projectId: string;
}

export const ProjectLoader: React.FC<ProjectLoaderProps> = ({ projectId }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProject = async () => {
      try {
        setLoading(true);
        setError(null);
        const projectManager = ProjectManager.getInstance();
        const loadedProject = await projectManager.getProject(projectId);
        setProject(loadedProject);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load project');
        console.error('Error loading project:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!project) {
    return <div className={styles.error}>Project not found</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{project.name}</h1>
      {project.description && (
        <p className={styles.description}>{project.description}</p>
      )}
      {/* Add more project content here */}
    </div>
  );
};
