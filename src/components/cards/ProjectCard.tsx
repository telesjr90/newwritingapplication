import React from 'react';
import styles from './ProjectCard.module.scss';

interface Project {
  id: string;
  title: string;
  description: string;
  lastModified: string;
  progress: number;
  wordCount: number;
}

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
  return (
    <div className={styles.projectCard} onClick={onClick}>
      <div className={styles.header}>
        <h3 className={styles.title}>{project.title}</h3>
        <div className={styles.progress}>
          <div className={styles.progressBar} style={{ width: `${project.progress}%` }} />
          <span className={styles.progressText}>{project.progress}%</span>
        </div>
      </div>
      <p className={styles.description}>{project.description}</p>
      <div className={styles.footer}>
        <span className={styles.wordCount}>{project.wordCount} words</span>
        <span className={styles.lastModified}>
          Last modified: {new Date(project.lastModified).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};
