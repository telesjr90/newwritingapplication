import { Document, Project } from '@/services/storage/types/project';

export class LocalStorageService {
  private static instance: LocalStorageService;
  private readonly PROJECTS_KEY = 'projects';
  private readonly CURRENT_PROJECT_KEY = 'currentProject';

  private constructor() {
    // Initialize with default projects if none exist
    const projects = this.getProjects();
    if (projects.length === 0) {
      const defaultProjects = [
        {
          id: 'default_project',
          name: 'New Project',
          synopsis: '',
          metadata: {
            type: 'novel',
            genre: '',
            targetAudience: '',
            exportPreferences: {
              format: 'pdf',
              includeNotes: true,
              includeMeta: true,
            },
          },
          documents: [],
          wordCount: 0,
          progress: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];
      localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(defaultProjects));
    }
  }

  static getInstance(): LocalStorageService {
    if (!LocalStorageService.instance) {
      LocalStorageService.instance = new LocalStorageService();
    }
    return LocalStorageService.instance;
  }

  getProjects(): Project[] {
    const projectsJson = localStorage.getItem(this.PROJECTS_KEY);
    if (!projectsJson) {
      return [];
    }

    try {
      const projects = JSON.parse(projectsJson);
      return projects.map((project: any) => ({
        ...project,
        metadata: {
          type: project.metadata?.type || 'novel',
          genre: project.metadata?.genre || '',
          targetAudience: project.metadata?.targetAudience || '',
          exportPreferences: {
            format: project.metadata?.exportPreferences?.format || 'pdf',
            includeNotes: project.metadata?.exportPreferences?.includeNotes ?? true,
            includeMeta: project.metadata?.exportPreferences?.includeMeta ?? true,
          },
        },
        documents: project.documents || [],
        wordCount: project.wordCount || 0,
        progress: project.progress || 0,
        createdAt: project.createdAt || Date.now(),
        updatedAt: project.updatedAt || Date.now(),
      }));
    } catch {
      return [];
    }
  }

  saveProject(project: Project): void {
    const projects = this.getProjects();
    const index = projects.findIndex(p => p.id === project.id);

    if (index !== -1) {
      projects[index] = project;
    } else {
      projects.push(project);
    }

    localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(projects));
  }

  deleteProject(projectId: string): void {
    const projects = this.getProjects().filter(p => p.id !== projectId);
    localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(projects));

    if (this.getCurrentProjectId() === projectId) {
      this.setCurrentProjectId(null);
    }
  }

  saveDocument(document: Document): void {
    const projects = this.getProjects();
    const project = projects.find(p => p.id === document.projectId);

    if (!project) {
      throw new Error('Project not found');
    }

    const documentIndex = project.documents.findIndex(d => d.id === document.id);
    if (documentIndex !== -1) {
      project.documents[documentIndex] = document;
    } else {
      project.documents.push(document);
    }

    project.updatedAt = Date.now();
    this.saveProject(project);
  }

  deleteDocument(documentId: string): void {
    const projects = this.getProjects();
    const project = projects.find(p => p.documents.some(d => d.id === documentId));

    if (project) {
      project.documents = project.documents.filter(d => d.id !== documentId);
      project.updatedAt = Date.now();
      this.saveProject(project);
    }
  }

  getCurrentProjectId(): string | null {
    return localStorage.getItem(this.CURRENT_PROJECT_KEY);
  }

  setCurrentProjectId(projectId: string | null): void {
    if (projectId) {
      localStorage.setItem(this.CURRENT_PROJECT_KEY, projectId);
    } else {
      localStorage.removeItem(this.CURRENT_PROJECT_KEY);
    }
  }

  clearStorage(): void {
    localStorage.removeItem(this.PROJECTS_KEY);
    localStorage.removeItem(this.CURRENT_PROJECT_KEY);
  }
}
