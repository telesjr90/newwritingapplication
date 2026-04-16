import { Database } from 'sqlite';
import { getDatabase } from '../connection';
import { createLogger } from '../../utils/logger';

const logger = createLogger('Project');

export interface ProjectSettings {
  theme?: string;
  fontSize?: number;
  autoSave?: boolean;
  analysisPreferences?: {
    enableCharacterAnalysis?: boolean;
    enablePlotAnalysis?: boolean;
    enableThemeAnalysis?: boolean;
  };
}

export interface Project {
  id: number;
  title: string;
  description?: string;
  content?: string;
  settings?: ProjectSettings;
  created_at: string;
  updated_at: string;
}

export class ProjectModel {
  private db: Database;

  constructor() {
    this.db = getDatabase();
  }

  async create(data: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
    try {
      const { title, description, content, settings } = data;
      const result = await this.db.run(
        `INSERT INTO projects (title, description, content, settings)
         VALUES (?, ?, ?, ?)`,
        title,
        description || null,
        content || null,
        settings ? JSON.stringify(settings) : null
      );

      if (result.lastID) {
        return this.getById(result.lastID);
      }
      throw new Error('Failed to create project');
    } catch (error) {
      logger.error('Error creating project:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Project> {
    try {
      const project = await this.db.get<Project>('SELECT * FROM projects WHERE id = ?', id);
      if (!project) {
        throw new Error(`Project with id ${id} not found`);
      }
      return this.parseProject(project);
    } catch (error) {
      logger.error(`Error getting project ${id}:`, error);
      throw error;
    }
  }

  async update(id: number, data: Partial<Omit<Project, 'id' | 'created_at' | 'updated_at'>>): Promise<Project> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(key === 'settings' ? JSON.stringify(value) : value);
        }
      });

      if (updates.length === 0) {
        return this.getById(id);
      }

      values.push(id);
      await this.db.run(
        `UPDATE projects SET ${updates.join(', ')} WHERE id = ?`,
        ...values
      );

      return this.getById(id);
    } catch (error) {
      logger.error(`Error updating project ${id}:`, error);
      throw error;
    }
  }

  async delete(id: number): Promise<void> {
    try {
      const result = await this.db.run('DELETE FROM projects WHERE id = ?', id);
      if (result.changes === 0) {
        throw new Error(`Project with id ${id} not found`);
      }
    } catch (error) {
      logger.error(`Error deleting project ${id}:`, error);
      throw error;
    }
  }

  async getAll(): Promise<Project[]> {
    try {
      const projects = await this.db.all<Project[]>('SELECT * FROM projects ORDER BY updated_at DESC');
      return projects.map(this.parseProject);
    } catch (error) {
      logger.error('Error getting all projects:', error);
      throw error;
    }
  }

  async search(query: string): Promise<Project[]> {
    try {
      const projects = await this.db.all<Project[]>(
        `SELECT * FROM projects 
         WHERE title LIKE ? OR description LIKE ?
         ORDER BY updated_at DESC`,
        `%${query}%`,
        `%${query}%`
      );
      return projects.map(this.parseProject);
    } catch (error) {
      logger.error('Error searching projects:', error);
      throw error;
    }
  }

  private parseProject(project: Project): Project {
    return {
      ...project,
      settings: project.settings ? JSON.parse(project.settings as unknown as string) : undefined,
    };
  }
} 