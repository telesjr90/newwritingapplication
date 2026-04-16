import { LocalStorageService } from '@/services/storage/localStorage';
import { useCallback, useEffect, useState } from 'react';
import type {
  BulkOperationResult,
  Project,
  ProjectError,
  ProjectFilters,
  ProjectStatistics,
  ProjectTemplate,
} from '../types';

interface UseProjectManagementProps {
  initialFilters?: ProjectFilters;
}

interface UseProjectManagementReturn {
  projects: Project[];
  filteredProjects: Project[];
  selectedProjects: Set<string>;
  currentProject: Project | null;
  templates: ProjectTemplate[];
  statistics: ProjectStatistics;
  filters: ProjectFilters;
  loading: boolean;
  error: ProjectError | null;
  setFilters: (filters: ProjectFilters) => void;
  setSelectedProjects: (projects: Set<string>) => void;
  setCurrentProject: (project: Project | null) => void;
  loadProjects: () => Promise<void>;
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'lastModified'>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<Project>;
  deleteProjects: (ids: string[]) => Promise<BulkOperationResult>;
  archiveProjects: (ids: string[]) => Promise<BulkOperationResult>;
  duplicateProjects: (ids: string[]) => Promise<BulkOperationResult>;
  toggleFavorite: (id: string) => Promise<void>;
  exportProjects: (ids: string[], format: string) => Promise<BulkOperationResult>;
}

const defaultFilters: ProjectFilters = {
  sortBy: 'lastModified',
  sortDirection: 'desc',
  search: '',
  favoritesOnly: false,
  status: [],
  type: [],
  genre: [],
  dateRange: null,
  tags: [],
};

export const useProjectManagement = ({
  initialFilters = defaultFilters,
}: UseProjectManagementProps = {}): UseProjectManagementReturn => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const [statistics, setStatistics] = useState<ProjectStatistics>({
    total: 0,
    byType: {} as Record<string, number>,
    byGenre: {},
    byStatus: {} as Record<string, number>,
    totalWordCount: 0,
    averageProgress: 0,
  });
  const [filters, setFilters] = useState<ProjectFilters>(initialFilters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ProjectError | null>(null);

  const storageService = LocalStorageService.getInstance();

  // Load projects
  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allProjects = storageService.getProjects();
      setProjects(allProjects);
    } catch (err) {
      setError(err as ProjectError);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create project
  const createProject = useCallback(
    async (project: Omit<Project, 'id' | 'createdAt' | 'lastModified'>): Promise<Project> => {
      setLoading(true);
      setError(null);
      try {
        const now = Date.now();
        const newProject: Project = {
          ...project,
          id: `project_${now}_${Math.random().toString(36).substring(2, 9)}`,
          createdAt: now,
          lastModified: now,
          wordCount: 0,
          progress: 0,
        };

        storageService.saveProject(newProject);
        setProjects(prev => [...prev, newProject]);
        return newProject;
      } catch (err) {
        setError(err as ProjectError);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Update project
  const updateProject = useCallback(
    async (id: string, updates: Partial<Project>): Promise<Project> => {
      setLoading(true);
      setError(null);
      try {
        const existingProjects = storageService.getProjects();
        const projectIndex = existingProjects.findIndex(p => p.id === id);

        if (projectIndex === -1) {
          throw new Error('Project not found');
        }

        const updatedProject = {
          ...existingProjects[projectIndex],
          ...updates,
          lastModified: Date.now(),
        };

        storageService.saveProject(updatedProject);
        setProjects(prev => prev.map(p => (p.id === id ? updatedProject : p)));
        return updatedProject;
      } catch (err) {
        setError(err as ProjectError);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Bulk operations
  const performBulkOperation = useCallback(
    async (ids: string[], operation: string): Promise<BulkOperationResult> => {
      setLoading(true);
      setError(null);
      try {
        // TODO: Replace with actual API call
        const response = await fetch(`/api/projects/bulk/${operation}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        });
        const result = await response.json();
        await loadProjects(); // Refresh projects after bulk operation
        return result;
      } catch (err) {
        setError(err as ProjectError);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadProjects]
  );

  const deleteProjects = useCallback(
    (ids: string[]) => performBulkOperation(ids, 'delete'),
    [performBulkOperation]
  );

  const archiveProjects = useCallback(
    (ids: string[]) => performBulkOperation(ids, 'archive'),
    [performBulkOperation]
  );

  const duplicateProjects = useCallback(
    (ids: string[]) => performBulkOperation(ids, 'duplicate'),
    [performBulkOperation]
  );

  const exportProjects = useCallback(
    (ids: string[], format: string) => performBulkOperation(ids, `export/${format}`),
    [performBulkOperation]
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const project = projects.find(p => p.id === id);
      if (project) {
        await updateProject(id, { isFavorite: !project.isFavorite });
      }
    },
    [projects, updateProject]
  );

  // Filter and sort projects
  useEffect(() => {
    let result = [...projects];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        p =>
          p.title.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower) ||
          p.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Apply status filter
    if (filters.status.length > 0) {
      result = result.filter(p => filters.status.includes(p.status));
    }

    // Apply type filter
    if (filters.type.length > 0) {
      result = result.filter(p => filters.type.includes(p.type));
    }

    // Apply genre filter
    if (filters.genre.length > 0) {
      result = result.filter(p => p.genre.some(g => filters.genre.includes(g)));
    }

    // Apply favorites filter
    if (filters.favoritesOnly) {
      result = result.filter(p => p.isFavorite);
    }

    // Apply date range filter
    if (filters.dateRange) {
      result = result.filter(
        p =>
          new Date(p.lastModified) >= filters.dateRange!.start &&
          new Date(p.lastModified) <= filters.dateRange!.end
      );
    }

    // Apply tags filter
    if (filters.tags.length > 0) {
      result = result.filter(p => p.tags.some(t => filters.tags.includes(t)));
    }

    // Apply sorting
    result.sort((a, b) => {
      const aValue = a[filters.sortBy];
      const bValue = b[filters.sortBy];
      const modifier = filters.sortDirection === 'asc' ? 1 : -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return aValue.localeCompare(bValue) * modifier;
      }
      if (aValue instanceof Date && bValue instanceof Date) {
        return (aValue.getTime() - bValue.getTime()) * modifier;
      }
      return ((aValue as number) - (bValue as number)) * modifier;
    });

    setFilteredProjects(result);
  }, [projects, filters]);

  // Calculate statistics
  useEffect(() => {
    const stats: ProjectStatistics = {
      total: projects.length,
      byType: {} as Record<string, number>,
      byGenre: {},
      byStatus: {} as Record<string, number>,
      totalWordCount: 0,
      averageProgress: 0,
      recentActivity: {
        created: 0,
        modified: 0,
        completed: 0,
      },
    };

    projects.forEach(project => {
      // Count by type
      stats.byType[project.type] = (stats.byType[project.type] || 0) + 1;

      // Count by genre
      project.genre.forEach(genre => {
        stats.byGenre[genre] = (stats.byGenre[genre] || 0) + 1;
      });

      // Count by status
      stats.byStatus[project.status] = (stats.byStatus[project.status] || 0) + 1;

      // Calculate totals
      stats.totalWordCount += project.wordCount;

      // Track recent activity
      const now = new Date();
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const createdDate = new Date(project.createdAt);
      const modifiedDate = new Date(project.lastModified);

      if (createdDate >= oneWeekAgo) {
        stats.recentActivity!.created++;
      }
      if (modifiedDate >= oneWeekAgo) {
        stats.recentActivity!.modified++;
      }
      if (project.status === 'completed') {
        stats.recentActivity!.completed++;
      }
    });

    // Calculate averages
    stats.averageProgress =
      projects.length > 0 ? projects.reduce((acc, p) => acc + p.progress, 0) / projects.length : 0;

    setStatistics(stats);
  }, [projects]);

  return {
    projects,
    filteredProjects,
    selectedProjects,
    currentProject,
    templates,
    statistics,
    filters,
    loading,
    error,
    setFilters,
    setSelectedProjects,
    setCurrentProject,
    loadProjects,
    createProject,
    updateProject,
    deleteProjects,
    archiveProjects,
    duplicateProjects,
    toggleFavorite,
    exportProjects,
  };
};
