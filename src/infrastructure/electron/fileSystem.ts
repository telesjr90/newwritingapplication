import { app } from 'electron';
import { promises as fs } from 'fs';
import { join } from 'path';
import { Logger } from '../logging/logger';

export interface ProjectFile {
  id: number;
  name: string;
  content: string;
  lastModified: Date;
}

export class FileSystem {
  private static projectsDir: string;

  private constructor() {}

  public static async initialize(): Promise<void> {
    try {
      const userDataPath = app.getPath('userData');
      FileSystem.projectsDir = join(userDataPath, 'projects');
      await fs.mkdir(FileSystem.projectsDir, { recursive: true });
      Logger.info('File system initialized', { projectsDir: FileSystem.projectsDir });
    } catch (error) {
      Logger.error('Failed to initialize file system', { error });
      throw new Error('File system initialization failed');
    }
  }

  public static async saveProject(project: ProjectFile): Promise<void> {
    try {
      const projectDir = join(FileSystem.projectsDir, project.id.toString());
      await fs.mkdir(projectDir, { recursive: true });

      const metadata = {
        id: project.id,
        name: project.name,
        lastModified: project.lastModified.toISOString(),
      };

      // Save metadata
      await fs.writeFile(
        join(projectDir, 'metadata.json'),
        JSON.stringify(metadata, null, 2),
        'utf-8'
      );

      // Save content
      await fs.writeFile(
        join(projectDir, 'content.md'),
        project.content,
        'utf-8'
      );

      Logger.info('Project saved successfully', { projectId: project.id });
    } catch (error) {
      Logger.error('Failed to save project', { error, projectId: project.id });
      throw new Error(`Failed to save project ${project.id}`);
    }
  }

  public static async loadProject(id: number): Promise<ProjectFile> {
    try {
      const projectDir = join(FileSystem.projectsDir, id.toString());

      // Read metadata
      const metadataRaw = await fs.readFile(
        join(projectDir, 'metadata.json'),
        'utf-8'
      );
      const metadata = JSON.parse(metadataRaw);

      // Read content
      const content = await fs.readFile(
        join(projectDir, 'content.md'),
        'utf-8'
      );

      Logger.info('Project loaded successfully', { projectId: id });

      return {
        id: metadata.id,
        name: metadata.name,
        content,
        lastModified: new Date(metadata.lastModified),
      };
    } catch (error) {
      Logger.error('Failed to load project', { error, projectId: id });
      throw new Error(`Failed to load project ${id}`);
    }
  }

  public static async deleteProject(id: number): Promise<void> {
    try {
      const projectDir = join(FileSystem.projectsDir, id.toString());
      await fs.rm(projectDir, { recursive: true, force: true });
      Logger.info('Project deleted successfully', { projectId: id });
    } catch (error) {
      Logger.error('Failed to delete project', { error, projectId: id });
      throw new Error(`Failed to delete project ${id}`);
    }
  }

  public static async listProjects(): Promise<ProjectFile[]> {
    try {
      const projectDirs = await fs.readdir(FileSystem.projectsDir);
      const projects: ProjectFile[] = [];

      for (const dir of projectDirs) {
        try {
          const projectId = parseInt(dir, 10);
          if (!isNaN(projectId)) {
            const project = await FileSystem.loadProject(projectId);
            projects.push(project);
          }
        } catch (error) {
          Logger.warn('Failed to load project during listing', { error, projectDir: dir });
          // Continue loading other projects
          continue;
        }
      }

      Logger.info('Projects listed successfully', { count: projects.length });
      return projects;
    } catch (error) {
      Logger.error('Failed to list projects', { error });
      throw new Error('Failed to list projects');
    }
  }

  public static async exportProject(id: number, exportPath: string): Promise<void> {
    try {
      const project = await FileSystem.loadProject(id);

      // Create export directory if it doesn't exist
      await fs.mkdir(join(exportPath, '..'), { recursive: true });

      // Export as a single markdown file with metadata as frontmatter
      const exportContent = `---
id: ${project.id}
name: ${project.name}
lastModified: ${project.lastModified.toISOString()}
---

${project.content}`;

      await fs.writeFile(exportPath, exportContent, 'utf-8');
      Logger.info('Project exported successfully', { projectId: id, exportPath });
    } catch (error) {
      Logger.error('Failed to export project', { error, projectId: id });
      throw new Error(`Failed to export project ${id}`);
    }
  }

  public static async importProject(importPath: string): Promise<ProjectFile> {
    try {
      const content = await fs.readFile(importPath, 'utf-8');
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);

      if (!frontmatterMatch) {
        throw new Error('Invalid project file format');
      }

      const [, frontmatter, projectContent] = frontmatterMatch;
      const metadata = Object.fromEntries(
        frontmatter.split('\n').map(line => {
          const [key, value] = line.split(': ');
          return [key, value];
        })
      );

      const project: ProjectFile = {
        id: parseInt(metadata.id, 10),
        name: metadata.name,
        content: projectContent,
        lastModified: new Date(metadata.lastModified),
      };

      await FileSystem.saveProject(project);
      Logger.info('Project imported successfully', { projectId: project.id });
      return project;
    } catch (error) {
      Logger.error('Failed to import project', { error, importPath });
      throw new Error(`Failed to import project from ${importPath}`);
    }
  }
}
