export interface Project {
  id: string;
  title: string;
  description: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  genre: string;
  type: string;
  wordCount: number;
  status: 'draft' | 'in_progress' | 'completed' | 'archived';
}

export interface ProjectStats {
  totalProjects: number;
  totalWords: number;
  averageProgress: number;
}

export interface ProjectFilters {
  favoritesOnly: boolean;
  sortBy: string;
  search: string;
  type?: string;
  genre?: string;
  sortDirection: 'asc' | 'desc';
}

export interface ProjectError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export type { RootState } from '@/store';
