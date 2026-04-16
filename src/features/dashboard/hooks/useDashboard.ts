import { useActivity } from '@/hooks/useActivity';
import { useProjects } from '@/hooks/useProjects';
import { useStats } from '@/hooks/useStats';
import type { Project } from '@/types/project';
import { useCallback, useMemo, useState } from 'react';
import type { DashboardState, ExportOptions, ProjectFilter } from '../types/dashboard';

const initialFilter: ProjectFilter = {
  status: 'all',
  searchQuery: '',
  dateRange: null,
  tags: [],
};

export const useDashboard = () => {
  const [state, setState] = useState<DashboardState>({
    filters: initialFilter,
    isExporting: false,
    error: null,
    previousStats: null,
  });

  const { projects, isLoading: projectsLoading } = useProjects();
  const { stats, previousStats, isLoading: statsLoading } = useStats();
  const { activities, isLoading: activitiesLoading } = useActivity();

  const setError = useCallback((error: Error | null) => {
    setState(prev => ({ ...prev, error }));
  }, []);

  const updateFilters = useCallback((filters: Partial<ProjectFilter>) => {
    setState(prev => ({
      ...prev,
      filters: { ...prev.filters, ...filters },
    }));
  }, []);

  const filteredProjects = useMemo(() => {
    try {
      return projects.filter((project: Project) => {
        const { status, searchQuery, dateRange, tags } = state.filters;

        // Status filter
        if (status !== 'all' && project.status !== status) {
          return false;
        }

        // Search query filter
        if (searchQuery && !project.title.toLowerCase().includes(searchQuery.toLowerCase())) {
          return false;
        }

        // Date range filter
        if (dateRange) {
          const projectDate = new Date(project.lastModified);
          if (projectDate < dateRange.startDate || projectDate > dateRange.endDate) {
            return false;
          }
        }

        // Tags filter
        if (tags.length > 0 && !tags.some(tag => project.tags?.includes(tag))) {
          return false;
        }

        return true;
      });
    } catch (error) {
      setError(error as Error);
      return [];
    }
  }, [projects, state.filters, setError]);

  const exportDashboardData = useCallback(
    async (options: ExportOptions) => {
      try {
        setState(prev => ({ ...prev, isExporting: true }));

        const dataToExport = {
          ...(options.includeStats && { stats }),
          ...(options.includeProjects && { projects: filteredProjects }),
          ...(options.includeActivity && { activities }),
        };

        // Generate file based on format
        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
          type: `application/${options.format}`,
        });

        // Create download link and trigger download
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-export.${options.format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        setError(error as Error);
      } finally {
        setState(prev => ({ ...prev, isExporting: false }));
      }
    },
    [stats, filteredProjects, activities]
  );

  // Update state.previousStats when stats change
  useMemo(() => {
    if (previousStats) {
      setState(prev => ({ ...prev, previousStats }));
    }
  }, [previousStats]);

  return {
    state,
    filteredProjects,
    isLoading: projectsLoading || statsLoading || activitiesLoading,
    updateFilters,
    exportDashboardData,
    setError,
  };
};
