const STORAGE_KEYS = {
  EDITOR_CONTENT: 'editor_content',
  CURRENT_PROJECT: 'current_project',
  PROJECTS: 'projects',
} as const;

export interface Project {
  id: string;
  title: string;
  content: string;
  lastModified: number;
  metadata?: {
    type?: string;
    genre?: string;
    synopsis?: string;
    targetAudience?: string;
    exportPreferences?: {
      format: string;
      includeMetadata: boolean;
      includeAnalysis: boolean;
    };
  };
}

export class StorageService {
  public static saveContent(content: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EDITOR_CONTENT, content);
    } catch (error) {
      console.error('Failed to save content:', error);
    }
  }

  public static loadContent(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.EDITOR_CONTENT);
    } catch (error) {
      console.error('Failed to load content:', error);
      return null;
    }
  }

  public static saveProject(project: Project): void {
    try {
      const projects = this.getProjects();
      const existingIndex = projects.findIndex(p => p.id === project.id);

      if (existingIndex >= 0) {
        projects[existingIndex] = project;
      } else {
        projects.push(project);
      }

      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
      this.setCurrentProject(project.id);
    } catch (error) {
      console.error('Failed to save project:', error);
    }
  }

  public static getProjects(): Project[] {
    try {
      const projectsJson = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      return projectsJson ? JSON.parse(projectsJson) : [];
    } catch (error) {
      console.error('Failed to load projects:', error);
      return [];
    }
  }

  public static getProject(id: string): Project | null {
    try {
      const projects = this.getProjects();
      return projects.find(p => p.id === id) || null;
    } catch (error) {
      console.error('Failed to load project:', error);
      return null;
    }
  }

  public static deleteProject(id: string): void {
    try {
      const projects = this.getProjects().filter(p => p.id !== id);
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));

      // If the deleted project was the current project, clear the current project
      if (this.getCurrentProject() === id) {
        this.clearCurrentProject();
      }
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  }

  public static setCurrentProject(id: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_PROJECT, id);
    } catch (error) {
      console.error('Failed to set current project:', error);
    }
  }

  public static getCurrentProject(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENT_PROJECT);
    } catch (error) {
      console.error('Failed to get current project:', error);
      return null;
    }
  }

  public static clearCurrentProject(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_PROJECT);
    } catch (error) {
      console.error('Failed to clear current project:', error);
    }
  }

  public static clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.EDITOR_CONTENT);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_PROJECT);
      localStorage.removeItem(STORAGE_KEYS.PROJECTS);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }
}
