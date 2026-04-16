export type ProjectStatus = 'draft' | 'in_progress' | 'review' | 'completed' | 'archived';
export type ProjectType = 'novel' | 'short-story' | 'screenplay' | 'poetry';
export type SortField =
  | 'name'
  | 'lastModified'
  | 'wordCount'
  | 'progress'
  | 'deadline'
  | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface ProjectMetadata {
  type: string;
  genre: string;
  targetAudience: string;
  exportPreferences: Record<string, unknown>;
  progress?: number;
  wordCount?: number;
  targetWordCount?: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  type: string;
  metadata: {
    type: string;
    exportPreferences: {
      format: string;
      template: string;
    };
  };
}

export interface ProjectData {
  title: string;
  synopsis?: string;
  type: ProjectType;
  metadata: ProjectMetadata;
}

export interface Project {
  id: string;
  title: string;
  synopsis: string;
  documents: Array<Record<string, unknown>>;
  metadata: ProjectMetadata;
  createdAt: number;
  updatedAt: number;
  progress: number;
  wordCount: number;
  status?: string;
  isFavorite?: boolean;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  wordCount: number;
}

export interface ProjectStatistics {
  total: number;
  byType: Record<ProjectType, number>;
  byGenre: Record<string, number>;
  byStatus: Record<ProjectStatus, number>;
  totalWordCount: number;
  averageProgress: number;
  recentActivity?: {
    created: number;
    modified: number;
    completed: number;
  };
}

export interface ProjectFilters {
  sortBy: SortField;
  sortDirection: SortDirection;
  search: string;
  favoritesOnly: boolean;
  status: ProjectStatus[];
  type: ProjectType[];
  genre: string[];
  dateRange: { start: Date; end: Date } | null;
  tags: string[];
  author?: string;
  collaborator?: string;
  wordCountRange?: { min: number; max: number };
  progressRange?: { min: number; max: number };
}

export interface ProjectError {
  code: string;
  message: string;
  details?: unknown;
}

export interface BulkOperationResult {
  successful: string[];
  failed: Array<{
    id: string;
    error: ProjectError;
  }>;
}

export interface ProjectSortOptions {
  field: SortField;
  direction: SortDirection;
}

export interface ProjectListProps {
  projects: Project[];
  selectedProjects: Set<string>;
  onSelect: (project: Project, isMultiSelect: boolean) => void;
  onToggleFavorite: (projectId: string) => void;
  sortOptions?: ProjectSortOptions;
  onSortChange?: (options: ProjectSortOptions) => void;
  loading?: boolean;
  error?: ProjectError;
}

export interface ProjectStatsProps {
  total: number;
  byType: Record<ProjectType, number>;
  byGenre: Record<string, number>;
  totalWordCount: number;
  averageProgress: number;
  selectedCount: number;
}

export interface ProjectFiltersProps {
  filters: ProjectFilters;
  availableGenres: string[];
  onFilterChange: (filters: ProjectFilters) => void;
  onClear: () => void;
}

export interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (project: Omit<Project, 'id' | 'createdAt' | 'lastModified'>) => Promise<void>;
  availableTemplates: ProjectTemplate[];
  loading?: boolean;
  error?: ProjectError;
}
