import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ProjectService } from '../services/projectService';
import { Project, ProjectData, ProjectTemplate } from '../services/types';
import { RootState } from './store';
import { projectActions } from './store/projectSlice';

export const useProject = () => {
  const dispatch = useDispatch();
  const { projects, currentProject, recentProjects, stats, filters, loading, error } = useSelector(
    (state: RootState) => state.project
  );

  const [isLoading, setIsLoading] = useState(false);
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const projectServiceInstance = ProjectService.getInstance();

  // Load initial data
  useEffect(() => {
    loadProjects();
    loadTemplates();
  }, []);

  // Load templates
  const loadTemplates = useCallback(async () => {
    try {
      const projectTemplates = await projectServiceInstance.getTemplates();
      setTemplates(projectTemplates);
    } catch (error) {
      dispatch(
        projectActions.setError({
          code: 'LOAD_TEMPLATES_ERROR',
          message: 'Failed to load templates',
          details: { error },
        })
      );
    }
  }, [dispatch, projectServiceInstance]);

  // Load all projects
  const loadProjects = useCallback(async () => {
    try {
      dispatch(projectActions.setLoading(true));
      const allProjects = await projectServiceInstance.getAllProjects();
      dispatch(projectActions.setProjects(allProjects));

      const recentProjs = await projectServiceInstance.getRecentProjects();
      dispatch(projectActions.setRecentProjects(recentProjs));

      const projectStats = await projectServiceInstance.getProjectStats();
      dispatch(projectActions.setStats(projectStats));
    } catch (error) {
      dispatch(
        projectActions.setError({
          code: 'LOAD_ERROR',
          message: 'Failed to load projects',
          details: { error },
        })
      );
    } finally {
      dispatch(projectActions.setLoading(false));
    }
  }, [dispatch, projectServiceInstance]);

  // Create new project
  const createProject = useCallback(
    async (data: ProjectData): Promise<Project> => {
      setIsLoading(true);
      try {
        const newProject = await projectServiceInstance.createProject(data);
        dispatch(projectActions.addProject(newProject));
        dispatch(projectActions.setCurrentProject(newProject));
        return newProject;
      } catch (err) {
        dispatch(
          projectActions.setError({
            code: 'CREATE_ERROR',
            message: err instanceof Error ? err.message : 'Failed to create project',
            details: { error: err },
          })
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, projectServiceInstance]
  );

  // Create project from template
  const createProjectFromTemplate = useCallback(
    async (templateId: string, projectData: ProjectData): Promise<Project> => {
      setIsLoading(true);
      try {
        const template = templates.find(t => t.id === templateId);
        if (!template) {
          throw new Error('Template not found');
        }

        const data: ProjectData = {
          ...projectData,
          type: template.type,
          genre: template.genre || projectData.genre,
          metadata: {
            ...template.metadata,
            ...projectData.metadata,
          },
        };

        const newProject = await projectServiceInstance.createProject(data);
        dispatch(projectActions.addProject(newProject));
        return newProject;
      } catch (err) {
        dispatch(
          projectActions.setError({
            code: 'CREATE_ERROR',
            message: err instanceof Error ? err.message : 'Failed to create project from template',
            details: { error: err },
          })
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, projectServiceInstance, templates]
  );

  // Update project
  const updateProject = useCallback(
    async (id: string, data: Partial<Project>) => {
      try {
        dispatch(projectActions.setLoading(true));
        const updatedProject = await projectServiceInstance.updateProject(id, data);
        dispatch(projectActions.updateProject(updatedProject));
        return updatedProject;
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'UPDATE_ERROR',
            message: 'Failed to update project',
            details: { error },
          })
        );
        throw error;
      } finally {
        dispatch(projectActions.setLoading(false));
      }
    },
    [dispatch, projectServiceInstance]
  );

  // Delete project
  const deleteProject = useCallback(
    async (id: string) => {
      try {
        dispatch(projectActions.setLoading(true));
        await projectServiceInstance.deleteProject(id);
        dispatch(projectActions.deleteProject(id));
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'DELETE_ERROR',
            message: 'Failed to delete project',
            details: { error },
          })
        );
        throw error;
      } finally {
        dispatch(projectActions.setLoading(false));
      }
    },
    [dispatch, projectServiceInstance]
  );

  // Set current project
  const setCurrentProject = useCallback(
    (project: Project | null) => {
      dispatch(projectActions.setCurrentProject(project));
    },
    [dispatch]
  );

  // Update filters
  const updateFilters = useCallback(
    (newFilters: ProjectFilters) => {
      dispatch(projectActions.setFilters(newFilters));
    },
    [dispatch]
  );

  // Toggle project favorite status
  const toggleFavorite = useCallback(
    async (id: string) => {
      try {
        const project = projects.find(p => p.id === id);
        if (project) {
          const updatedProject = await projectServiceInstance.updateProject(id, {
            favorite: !project.favorite,
          });
          dispatch(projectActions.updateProject(updatedProject));
        }
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'FAVORITE_ERROR',
            message: 'Failed to update favorite status',
            details: { error },
          })
        );
      }
    },
    [dispatch, projects, projectServiceInstance]
  );

  // Update chapter status
  const updateChapterStatus = useCallback(
    async (projectId: string, chapterId: string, status: 'draft' | 'review' | 'complete') => {
      try {
        const project = projects.find(p => p.id === projectId);
        if (project) {
          const updatedProject = await projectServiceInstance.updateProject(projectId, {
            chapterStatuses: new Map([
              ...(project.chapterStatuses || new Map()),
              [chapterId, status],
            ]),
          });
          dispatch(projectActions.updateProject(updatedProject));
        }
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'STATUS_ERROR',
            message: 'Failed to update chapter status',
            details: { error },
          })
        );
      }
    },
    [dispatch, projects, projectServiceInstance]
  );

  const getProject = useCallback(
    async (id: string): Promise<Project> => {
      setIsLoading(true);
      try {
        const project = await projectServiceInstance.getProject(id);
        return project;
      } catch (err) {
        dispatch(
          projectActions.setError({
            code: 'GET_ERROR',
            message: err instanceof Error ? err.message : 'Failed to get project',
            details: { error: err },
          })
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, projectServiceInstance]
  );

  const updateProjectFromService = useCallback(
    async (id: string, data: Partial<Project>): Promise<Project> => {
      setIsLoading(true);
      try {
        const project = await projectServiceInstance.updateProject(id, data);
        return project;
      } catch (err) {
        dispatch(
          projectActions.setError({
            code: 'UPDATE_ERROR',
            message: err instanceof Error ? err.message : 'Failed to update project',
            details: { error: err },
          })
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, projectServiceInstance]
  );

  return {
    // State
    projects,
    currentProject,
    recentProjects,
    stats,
    filters,
    loading,
    error,
    isLoading,
    templates,

    // Actions
    loadProjects,
    loadTemplates,
    createProject,
    createProjectFromTemplate,
    updateProject,
    deleteProject,
    setCurrentProject,
    updateFilters,
    toggleFavorite,
    updateChapterStatus,
    getProject,
    updateProjectFromService,
  };
};
