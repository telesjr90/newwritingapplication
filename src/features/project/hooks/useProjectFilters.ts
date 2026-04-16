import { useMemo } from 'react';
import { Project, ProjectFilters } from '@/features/project/hooks/types';

export const useProjectFilters = (
  projects: Project[],
  filters: ProjectFilters
) => {
  const filteredProjects = useMemo(() => {
    let result = [...projects];

    // Apply type filter
    if (filters.type) {
      result = result.filter(project => project.metadata.type === filters.type);
    }

    // Apply genre filter
    if (filters.genre) {
      result = result.filter(
        project => project.metadata.genre === filters.genre
      );
    }

    // Apply favorite filter
    if (filters.favorite) {
      result = result.filter(project => project.favorite);
    }

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        project =>
          project.title.toLowerCase().includes(searchLower) ||
          project.synopsis.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (filters.sortBy) {
      result.sort((a, b) => {
        let comparison = 0;
        switch (filters.sortBy) {
          case 'title':
            comparison = a.title.localeCompare(b.title);
            break;
          case 'updatedAt':
            comparison = b.updatedAt - a.updatedAt;
            break;
          case 'progress':
            comparison = b.progress - a.progress;
            break;
          case 'wordCount':
            comparison = b.wordCount - a.wordCount;
            break;
          default:
            comparison = 0;
        }
        return filters.sortDirection === 'desc' ? comparison : -comparison;
      });
    }

    return result;
  }, [projects, filters]);

  // Get unique genres from projects
  const availableGenres = useMemo(() => {
    const genres = new Set<string>();
    projects.forEach(project => {
      if (project.metadata.genre) {
        genres.add(project.metadata.genre);
      }
    });
    return Array.from(genres).sort();
  }, [projects]);

  // Calculate project statistics
  const statistics = useMemo(() => {
    const total = filteredProjects.length;
    const byType = filteredProjects.reduce((acc, project) => {
      const type = project.metadata.type;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byGenre = filteredProjects.reduce((acc, project) => {
      const genre = project.metadata.genre;
      if (genre) {
        acc[genre] = (acc[genre] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const totalWordCount = filteredProjects.reduce(
      (sum, project) => sum + project.wordCount,
      0
    );

    const averageProgress =
      total > 0
        ? filteredProjects.reduce((sum, project) => sum + project.progress, 0) /
          total
        : 0;

    return {
      total,
      byType,
      byGenre,
      totalWordCount,
      averageProgress,
    };
  }, [filteredProjects]);

  return {
    filteredProjects,
    availableGenres,
    statistics,
  };
};
