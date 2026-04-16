export interface ProjectMetadata {
  type: string;
  genre: string;
  targetAudience: string;
  exportPreferences: {
    format: string;
    template?: string;
    includeNotes?: boolean;
    includeMeta?: boolean;
  };
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
  avatarUrl?: string;
  lastActive?: number;
}

export type ProjectPhase = 'planning' | 'writing' | 'editing' | 'reviewing' | 'published';

export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string;
}

export interface ProgressHistoryEntry {
  date: string;
  progress: number;
  wordCount: number;
}

export interface ProjectData {
  title: string;
  synopsis: string;
  type?: string;
  genre?: string;
  targetAudience?: string;
  exportPreferences?: ProjectMetadata['exportPreferences'];
}

export interface Project extends Required<ProjectData> {
  id: string;
  createdAt: number;
  updatedAt: number;
  wordCount: number;
  progress: number;
  documents: Array<{
    id: string;
    title: string;
    content: string;
    createdAt: number;
    updatedAt: number;
    wordCount?: number;
  }>;
}

export interface ProjectStats {
  totalProjects: number;
  totalWords: number;
  averageProgress: number;
}

export type SortField =
  | 'title'
  | 'lastModified'
  | 'progress'
  | 'wordCount'
  | 'chapterCount'
  | 'characterCount';
export type SortOrder = 'asc' | 'desc';

export interface ProjectFilters {
  type?: ProjectMetadata['type'];
  genre?: string;
  favoritesOnly: boolean;
  sortField: SortField;
  sortOrder: SortOrder;
  search: string;
  selectedIds: string[];
}

export interface ProjectSortConfig {
  field: SortField;
  order: SortOrder;
}

export interface ProjectSelectionState {
  selectedIds: string[];
  lastSelected?: string;
}

export interface ProjectError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  type: string;
  genre?: string;
  metadata: ProjectMetadata;
  structure: {
    folders: Array<{
      name: string;
      subFolders?: string[];
      files?: Array<{
        name: string;
        content: string;
      }>;
    }>;
  };
}
