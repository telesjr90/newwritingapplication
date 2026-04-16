import { Database } from 'sqlite';
import { getDatabase } from '../connection';
import { createLogger } from '../../utils/logger';

const logger = createLogger('StoryElement');

export type StoryElementType = 'scene' | 'location' | 'item' | 'event' | 'plotPoint';

export interface StoryElementMetadata {
  importance?: number;
  timeline?: {
    start?: string;
    end?: string;
    duration?: string;
  };
  tags?: string[];
  relatedElements?: {
    id: number;
    type: string;
    relationship: string;
  }[];
  customFields?: Record<string, any>;
}

export interface StoryElement {
  id: number;
  project_id: number;
  type: StoryElementType;
  name: string;
  description?: string;
  metadata?: StoryElementMetadata;
  created_at: string;
  updated_at: string;
}

export class StoryElementModel {
  private db: Database;

  constructor() {
    this.db = getDatabase();
  }

  async create(data: Omit<StoryElement, 'id' | 'created_at' | 'updated_at'>): Promise<StoryElement> {
    try {
      const { project_id, type, name, description, metadata } = data;
      const result = await this.db.run(
        `INSERT INTO story_elements (project_id, type, name, description, metadata)
         VALUES (?, ?, ?, ?, ?)`,
        project_id,
        type,
        name,
        description || null,
        metadata ? JSON.stringify(metadata) : null
      );

      if (result.lastID) {
        return this.getById(result.lastID);
      }
      throw new Error('Failed to create story element');
    } catch (error) {
      logger.error('Error creating story element:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<StoryElement> {
    try {
      const element = await this.db.get<StoryElement>('SELECT * FROM story_elements WHERE id = ?', id);
      if (!element) {
        throw new Error(`Story element with id ${id} not found`);
      }
      return this.parseStoryElement(element);
    } catch (error) {
      logger.error(`Error getting story element ${id}:`, error);
      throw error;
    }
  }

  async getByProjectId(projectId: number, type?: StoryElementType): Promise<StoryElement[]> {
    try {
      let query = 'SELECT * FROM story_elements WHERE project_id = ?';
      const params: any[] = [projectId];

      if (type) {
        query += ' AND type = ?';
        params.push(type);
      }

      query += ' ORDER BY name';
      const elements = await this.db.all<StoryElement[]>(query, ...params);
      return elements.map(this.parseStoryElement);
    } catch (error) {
      logger.error(`Error getting story elements for project ${projectId}:`, error);
      throw error;
    }
  }

  async update(id: number, data: Partial<Omit<StoryElement, 'id' | 'created_at' | 'updated_at'>>): Promise<StoryElement> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(key === 'metadata' ? JSON.stringify(value) : value);
        }
      });

      if (updates.length === 0) {
        return this.getById(id);
      }

      values.push(id);
      await this.db.run(
        `UPDATE story_elements SET ${updates.join(', ')} WHERE id = ?`,
        ...values
      );

      return this.getById(id);
    } catch (error) {
      logger.error(`Error updating story element ${id}:`, error);
      throw error;
    }
  }

  async delete(id: number): Promise<void> {
    try {
      const result = await this.db.run('DELETE FROM story_elements WHERE id = ?', id);
      if (result.changes === 0) {
        throw new Error(`Story element with id ${id} not found`);
      }
    } catch (error) {
      logger.error(`Error deleting story element ${id}:`, error);
      throw error;
    }
  }

  async deleteByProjectId(projectId: number, type?: StoryElementType): Promise<void> {
    try {
      let query = 'DELETE FROM story_elements WHERE project_id = ?';
      const params: any[] = [projectId];

      if (type) {
        query += ' AND type = ?';
        params.push(type);
      }

      await this.db.run(query, ...params);
    } catch (error) {
      logger.error(`Error deleting story elements for project ${projectId}:`, error);
      throw error;
    }
  }

  async search(projectId: number, query: string, type?: StoryElementType): Promise<StoryElement[]> {
    try {
      let sql = `SELECT * FROM story_elements 
                 WHERE project_id = ? AND (name LIKE ? OR description LIKE ?)`;
      const params: any[] = [projectId, `%${query}%`, `%${query}%`];

      if (type) {
        sql += ' AND type = ?';
        params.push(type);
      }

      sql += ' ORDER BY name';
      const elements = await this.db.all<StoryElement[]>(sql, ...params);
      return elements.map(this.parseStoryElement);
    } catch (error) {
      logger.error(`Error searching story elements in project ${projectId}:`, error);
      throw error;
    }
  }

  private parseStoryElement(element: StoryElement): StoryElement {
    return {
      ...element,
      metadata: element.metadata ? JSON.parse(element.metadata as unknown as string) : undefined,
    };
  }
} 