import { Character } from '@/types/character';
import { TextMetrics, Theme } from '@/types/text-analysis';

// Base project interfaces
export interface ProjectMetadata {
  type: 'novel' | 'short-story' | 'screenplay';
  genre: string;
  targetAudience: string;
  exportPreferences: {
    format: 'pdf' | 'docx' | 'epub';
    includeNotes: boolean;
    includeMeta: boolean;
  };
  wordCount: number;
  characterCount: number;
  lastSavedAt?: number;
  lastEditedAt?: number;
  version: number;
}

export interface Document {
  id: string;
  name: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  projectId: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  synopsis: string;
  createdAt: number;
  updatedAt: number;
  documents: Document[];
  wordCount: number;
  progress: number;
  content: string;
  settings: ProjectSettings;
  metadata: ProjectMetadata;
}

export interface ProjectSettings {
  autoSave: boolean;
  autoSaveInterval: number;
  theme: 'light' | 'dark';
  fontSize: number;
  lineNumbers: boolean;
  wordWrap: boolean;
}

export type ProjectData = Omit<
  Project,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'documents'
  | 'wordCount'
  | 'progress'
  | 'content'
  | 'settings'
  | 'metadata'
>;

export interface ProjectFile {
  name: string;
  path: string;
  content: string;
  lastModified: Date;
}

export interface AnalysisResult {
  metrics: TextMetrics;
  characters?: Character[];
  themes?: Theme[];
  suggestions: string[];
  timestamp: Date;
}

export interface ProjectContextState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: Error | null;
}

export interface ProjectContextActions {
  createProject: (name: string, description?: string) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  setCurrentProject: (id: string) => Promise<void>;
  saveProject: (id: string) => Promise<void>;
}

export type ProjectContextValue = ProjectContextState & ProjectContextActions;
