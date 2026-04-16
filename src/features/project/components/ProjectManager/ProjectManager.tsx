import { NewProjectModal } from '@/features/project/components/ProjectManager/ProjectCreation';
import { ProjectLoader } from '@/features/project/components/ProjectManager/ProjectLoader';
import styles from '@/features/project/components/ProjectManager/ProjectManager.module.scss';
import { ProjectManager as ProjectManagerService } from '@/features/project/components/ProjectManager/services/storage/projectManager';
import { Project, ProjectData } from '@/features/project/components/ProjectManager/types';
import React, { useEffect, useState } from 'react';

export const ProjectManager: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const projectManager = ProjectManagerService.getInstance();

  useEffect(() => {
    loadProjects();
    const recentProjects = projectManager.getRecentProjects();
    if (recentProjects.length > 0) {
      setSelectedProjectId(recentProjects[0].id);
    }
  }, []);

  const loadProjects = () => {
    try {
      const allProjects = projectManager.getAllProjects();
      setProjects(allProjects.sort((a, b) => b.updatedAt - a.updatedAt));
      setError(null);
    } catch (err) {
      setError('Failed to load projects');
      console.error('Error loading projects:', err);
    }
  };

  const handleProjectCreated = (projectData: ProjectData) => {
    try {
      const now = Date.now();
      const project = projectManager.createProject(projectData.name, projectData.synopsis || '', {
        type: projectData.type || 'novel',
        genre: projectData.genre || '',
        targetAudience: projectData.targetAudience || '',
        exportPreferences: {
          format: 'pdf',
          includeNotes: true,
          includeMeta: true,
        },
        progress: 0,
        wordCount: 0,
        documents: [],
        createdAt: now,
        updatedAt: now,
      });

      setShowNewProjectModal(false);
      loadProjects();
      setSelectedProjectId(project.id);
      projectManager.setCurrentProjectId(project.id);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
      console.error('Error creating project:', err);
    }
  };

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId);
    const project = projects.find(p => p.id === projectId);
    if (project) {
      projectManager.updateProject({
        ...project,
        updatedAt: Date.now(),
      });
      loadProjects();
    }
  };

  const handleDeleteProject = async (projectId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      projectManager.deleteProject(projectId);
      loadProjects();

      if (selectedProjectId === projectId) {
        const remainingProjects = projects.filter(p => p.id !== projectId);
        setSelectedProjectId(remainingProjects[0]?.id || null);
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2 className={styles.title}>Projects</h2>
          <button onClick={() => setShowNewProjectModal(true)} className={styles.buttonPrimary}>
            New Project
          </button>
        </div>

        {error && (
          <div className={styles.error}>
            <p>{error}</p>
          </div>
        )}

        <div className={styles.projectList}>
          {projects.map(project => (
            <div
              key={project.id}
              className={`${styles.projectItem} ${
                selectedProjectId === project.id ? styles.selected : ''
              }`}
              onClick={() => handleProjectSelect(project.id)}
            >
              <h3 className={styles.projectTitle}>{project.name}</h3>
              {project.description && <p className={styles.description}>{project.description}</p>}
              <div className={styles.projectMeta}>
                <span className={styles.date}>
                  Last modified: {new Date(project.updatedAt).toLocaleDateString()}
                </span>
                <button
                  className={styles.buttonDanger}
                  onClick={(e: React.MouseEvent) => handleDeleteProject(project.id, e)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {projects.length === 0 && !showNewProjectModal && (
            <div className={styles.emptyState}>
              <p>No projects yet. Create your first project to get started.</p>
              <button className={styles.buttonPrimary} onClick={() => setShowNewProjectModal(true)}>
                Create Project
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={styles.content}>
        {selectedProjectId ? (
          <ProjectLoader projectId={selectedProjectId} />
        ) : (
          <div className={styles.noSelection}>
            <p>Select a project to view its content and analysis</p>
          </div>
        )}
      </div>

      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onSubmit={handleProjectCreated}
      />
    </div>
  );
};
