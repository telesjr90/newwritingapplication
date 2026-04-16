export interface ProjectMetadata {
  type: 'novel' | 'short_story' | 'screenplay';
  genre?: string;
  targetAudience?: string;
  exportPreferences?: {
    format?: 'pdf' | 'docx' | 'epub';
    template?: string;
  };
}

export interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  wordCount: number;
}

export interface Project {
  id: string;
  title: string;
  synopsis?: string;
  metadata: ProjectMetadata;
  createdAt: number;
  updatedAt: number;
  wordCount: number;
  progress: number;
  documents: Document[];
}

export interface ProjectData {
  title: string;
  synopsis?: string;
  type: ProjectMetadata['type'];
  genre?: string;
  targetAudience?: string;
  exportPreferences?: ProjectMetadata['exportPreferences'];
}

export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalWords: number;
}

export class ProjectError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProjectError';
  }
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  type: ProjectMetadata['type'];
  metadata: ProjectMetadata;
}
