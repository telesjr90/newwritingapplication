import { Project, ProjectData, ProjectError, ProjectStats, ProjectTemplate } from './types';

export class ProjectService {
  private static instance: ProjectService;
  private storageKey = 'projects';
  private templatesKey = 'project_templates';

  private constructor() {
    // Initialize empty projects array if none exists
    const projects = this.getFromStorage();
    if (!projects) {
      this.saveToStorage([]);
    }

    // Initialize default templates if none exist
    const templates = this.getTemplatesFromStorage();
    if (!templates) {
      this.saveTemplatesToStorage(DEFAULT_TEMPLATES);
    }
  }

  public static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  private getFromStorage(): Project[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading from storage:', error);
      return [];
    }
  }

  private saveToStorage(projects: Project[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(projects));
    } catch (error) {
      console.error('Error saving to storage:', error);
      throw new Error('Failed to save projects');
    }
  }

  private getTemplatesFromStorage(): ProjectTemplate[] {
    try {
      const data = localStorage.getItem(this.templatesKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading templates from storage:', error);
      return [];
    }
  }

  private saveTemplatesToStorage(templates: ProjectTemplate[]): void {
    try {
      localStorage.setItem(this.templatesKey, JSON.stringify(templates));
    } catch (error) {
      console.error('Error saving templates to storage:', error);
      throw new Error('Failed to save templates');
    }
  }

  public async getAllProjects(): Promise<Project[]> {
    try {
      return this.getFromStorage();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getProject(id: string): Promise<Project> {
    try {
      const projects = this.getFromStorage();
      const project = projects.find(p => p.id === id);
      if (!project) {
        throw new Error('Project not found');
      }
      return project;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async createProject(data: ProjectData): Promise<Project> {
    try {
      if (!data.title) {
        throw new Error('Project title is required');
      }

      const projects = this.getFromStorage();
      const now = Date.now();

      // Create initial document with empty chapter
      const firstDocument = {
        id: `doc_${now}_${Math.random().toString(36).substring(2, 9)}`,
        title: 'Chapter 1',
        content: '',
        createdAt: now,
        updatedAt: now,
        wordCount: 0,
      };

      const newProject: Project = {
        id: `project_${now}_${Math.random().toString(36).substring(2, 9)}`,
        title: data.title,
        synopsis: data.synopsis || '',
        metadata: {
          type: data.type || 'novel',
          genre: data.genre || '',
          targetAudience: data.targetAudience || '',
          exportPreferences: data.exportPreferences || {
            format: 'pdf',
            template: 'standard',
          },
        },
        createdAt: now,
        updatedAt: now,
        wordCount: 0,
        progress: 0,
        documents: [firstDocument],
      };

      projects.push(newProject);
      this.saveToStorage(projects);
      return newProject;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    try {
      const projects = this.getFromStorage();
      const index = projects.findIndex(p => p.id === id);
      if (index === -1) {
        throw new Error('Project not found');
      }

      const updatedProject = {
        ...projects[index],
        ...data,
        updatedAt: Date.now(),
      };

      projects[index] = updatedProject;
      this.saveToStorage(projects);
      return updatedProject;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async deleteProject(id: string): Promise<void> {
    try {
      const projects = this.getFromStorage();
      const filteredProjects = projects.filter(p => p.id !== id);
      if (filteredProjects.length === projects.length) {
        throw new Error('Project not found');
      }
      this.saveToStorage(filteredProjects);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getRecentProjects(limit: number = 5): Promise<Project[]> {
    try {
      const projects = this.getFromStorage();
      return projects.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getProjectStats(): Promise<ProjectStats> {
    try {
      const projects = this.getFromStorage();
      const totalProjects = projects.length;
      const totalWords = projects.reduce((sum, p) => sum + p.wordCount, 0);
      const totalProgress = projects.reduce((sum, p) => sum + p.progress, 0);
      const averageProgress = totalProjects > 0 ? totalProgress / totalProjects : 0;

      return {
        totalProjects,
        totalWords,
        averageProgress,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getTemplates(): Promise<ProjectTemplate[]> {
    try {
      return this.getTemplatesFromStorage() || DEFAULT_TEMPLATES;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: unknown): ProjectError {
    console.error('Project service error:', error);
    if (error instanceof Error) {
      return {
        code: 'PROJECT_ERROR',
        message: error.message,
      };
    }
    return {
      code: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred',
    };
  }
}

const DEFAULT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'novel_template',
    name: 'Novel',
    description: 'A traditional novel structure with chapters and scenes',
    type: 'novel',
    metadata: {
      type: 'novel',
      exportPreferences: {
        format: 'pdf',
        template: 'standard',
      },
    },
  },
  {
    id: 'short_story_template',
    name: 'Short Story',
    description: 'A concise narrative format for shorter works',
    type: 'short_story',
    metadata: {
      type: 'short_story',
      exportPreferences: {
        format: 'pdf',
        template: 'standard',
      },
    },
  },
  {
    id: 'screenplay_template',
    name: 'Screenplay',
    description: 'Standard screenplay format with scenes and dialogue',
    type: 'screenplay',
    metadata: {
      type: 'screenplay',
      exportPreferences: {
        format: 'pdf',
        template: 'screenplay',
      },
    },
  },
];
