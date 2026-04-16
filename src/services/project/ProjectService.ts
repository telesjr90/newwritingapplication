import { Project, ProjectData } from '@/features/project/types';

class ProjectService {
  private static instance: ProjectService;
  private storageKey = 'projects';

  private constructor() {
    // Initialize with empty projects array if none exists
    if (!localStorage.getItem(this.storageKey)) {
      localStorage.setItem(this.storageKey, JSON.stringify([]));
    }
  }

  public static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  public static async createProject(data: Partial<ProjectData>): Promise<Project> {
    const service = ProjectService.getInstance();
    return service.create(data);
  }

  public static async getProjects(): Promise<Project[]> {
    const service = ProjectService.getInstance();
    return service.getProjects();
  }

  public static async getProject(id: string): Promise<Project | null> {
    const service = ProjectService.getInstance();
    return service.getProjectById(id);
  }

  private async create(data: Partial<ProjectData>): Promise<Project> {
    const timestamp = Date.now();
    const project: Project = {
      id: `project_${timestamp}_${Math.random().toString(36).substr(2, 7)}`,
      title: data.title || 'Untitled Project',
      synopsis: data.synopsis || '',
      documents: [],
      metadata: {
        type: data.metadata?.type || 'novel',
        genre: data.metadata?.genre || '',
        targetAudience: data.metadata?.targetAudience || '',
        exportPreferences: data.metadata?.exportPreferences || {},
        progress: 0,
        wordCount: 0,
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      progress: 0,
      wordCount: 0,
      status: 'draft',
      isFavorite: false,
    };

    const existingProjects = this.getProjects();
    const updatedProjects = [...existingProjects, project];
    this.saveProjects(updatedProjects);

    return project;
  }

  private getProjects(): Project[] {
    const projectsJson = localStorage.getItem(this.storageKey);
    return projectsJson ? JSON.parse(projectsJson) : [];
  }

  private getProjectById(id: string): Project | null {
    const projects = this.getProjects();
    return projects.find(p => p.id === id) || null;
  }

  private saveProjects(projects: Project[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(projects));
  }

  public static async updateProject(
    id: string,
    updates: Partial<Project>
  ): Promise<Project | null> {
    const service = ProjectService.getInstance();
    return service.update(id, updates);
  }

  private async update(id: string, updates: Partial<Project>): Promise<Project | null> {
    const projects = this.getProjects();
    const index = projects.findIndex(p => p.id === id);

    if (index === -1) {
      return null;
    }

    const updatedProject = {
      ...projects[index],
      ...updates,
      updatedAt: Date.now(),
    };

    projects[index] = updatedProject;
    this.saveProjects(projects);

    return updatedProject;
  }
}

export { ProjectService };
