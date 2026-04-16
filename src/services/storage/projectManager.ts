import { Project, ProjectMetadata } from '@/services/storage/types/project';
import { LocalStorageService } from '@/services/storage/localStorage';

export class ProjectManager {
  private static instance: ProjectManager;
  private storage: LocalStorageService;

  private constructor() {
    this.storage = LocalStorageService.getInstance();
  }

  public static getInstance(): ProjectManager {
    if (!ProjectManager.instance) {
      ProjectManager.instance = new ProjectManager();
    }
    return ProjectManager.instance;
  }

  public createProject(
    name: string,
    synopsis: string,
    metadata: ProjectMetadata
  ): Project {
    const now = Date.now();
    const project: Project = {
      id: `project_${now}_${Math.random().toString(36).substring(2, 9)}`,
      name,
      synopsis,
      metadata,
      createdAt: now,
      updatedAt: now,
      documents: [],
      wordCount: 0,
      progress: 0,
    };

    this.storage.saveProject(project);
    return project;
  }

  public getProject(id: string): Project | undefined {
    return this.storage.getProjects().find(p => p.id === id);
  }

  public getAllProjects(): Project[] {
    return this.storage.getProjects();
  }

  public updateProject(project: Project): Project {
    const updatedProject = {
      ...project,
      updatedAt: Date.now(),
    };
    this.storage.saveProject(updatedProject);
    return updatedProject;
  }

  public deleteProject(id: string): void {
    this.storage.deleteProject(id);
  }

  public getRecentProjects(limit: number = 5): Project[] {
    return this.getAllProjects()
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, limit);
  }

  public getProjectStats(): {
    totalProjects: number;
    totalWords: number;
    averageProgress: number;
  } {
    const projects = this.getAllProjects();
    const totalProjects = projects.length;
    const totalWords = projects.reduce(
      (sum, project) => sum + project.wordCount,
      0
    );
    const totalProgress = projects.reduce(
      (sum, project) => sum + project.progress,
      0
    );
    const averageProgress =
      totalProjects > 0 ? totalProgress / totalProjects : 0;

    return {
      totalProjects,
      totalWords,
      averageProgress,
    };
  }
}
