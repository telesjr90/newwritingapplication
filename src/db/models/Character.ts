import { Database } from 'sqlite';
import { getDatabase } from '../connection';
import { createLogger } from '../../utils/logger';

const logger = createLogger('Character');

export interface CharacterTraits {
  personality?: string[];
  goals?: string[];
  conflicts?: string[];
  background?: string;
  archetype?: string;
  physicalDescription?: string;
}

export interface CharacterRelationship {
  characterId: number;
  type: string;
  description?: string;
  strength?: number;
}

export interface Character {
  id: number;
  project_id: number;
  name: string;
  description?: string;
  traits?: CharacterTraits;
  relationships?: CharacterRelationship[];
  created_at: string;
  updated_at: string;
}

export class CharacterModel {
  private db: Database;

  constructor() {
    this.db = getDatabase();
  }

  async create(data: Omit<Character, 'id' | 'created_at' | 'updated_at'>): Promise<Character> {
    try {
      const { project_id, name, description, traits, relationships } = data;
      const result = await this.db.run(
        `INSERT INTO characters (project_id, name, description, traits, relationships)
         VALUES (?, ?, ?, ?, ?)`,
        project_id,
        name,
        description || null,
        traits ? JSON.stringify(traits) : null,
        relationships ? JSON.stringify(relationships) : null
      );

      if (result.lastID) {
        return this.getById(result.lastID);
      }
      throw new Error('Failed to create character');
    } catch (error) {
      logger.error('Error creating character:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Character> {
    try {
      const character = await this.db.get<Character>('SELECT * FROM characters WHERE id = ?', id);
      if (!character) {
        throw new Error(`Character with id ${id} not found`);
      }
      return this.parseCharacter(character);
    } catch (error) {
      logger.error(`Error getting character ${id}:`, error);
      throw error;
    }
  }

  async getByProjectId(projectId: number): Promise<Character[]> {
    try {
      const characters = await this.db.all<Character[]>(
        'SELECT * FROM characters WHERE project_id = ? ORDER BY name',
        projectId
      );
      return characters.map(this.parseCharacter);
    } catch (error) {
      logger.error(`Error getting characters for project ${projectId}:`, error);
      throw error;
    }
  }

  async update(id: number, data: Partial<Omit<Character, 'id' | 'created_at' | 'updated_at'>>): Promise<Character> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(['traits', 'relationships'].includes(key) ? JSON.stringify(value) : value);
        }
      });

      if (updates.length === 0) {
        return this.getById(id);
      }

      values.push(id);
      await this.db.run(
        `UPDATE characters SET ${updates.join(', ')} WHERE id = ?`,
        ...values
      );

      return this.getById(id);
    } catch (error) {
      logger.error(`Error updating character ${id}:`, error);
      throw error;
    }
  }

  async delete(id: number): Promise<void> {
    try {
      const result = await this.db.run('DELETE FROM characters WHERE id = ?', id);
      if (result.changes === 0) {
        throw new Error(`Character with id ${id} not found`);
      }
    } catch (error) {
      logger.error(`Error deleting character ${id}:`, error);
      throw error;
    }
  }

  async deleteByProjectId(projectId: number): Promise<void> {
    try {
      await this.db.run('DELETE FROM characters WHERE project_id = ?', projectId);
    } catch (error) {
      logger.error(`Error deleting characters for project ${projectId}:`, error);
      throw error;
    }
  }

  async search(projectId: number, query: string): Promise<Character[]> {
    try {
      const characters = await this.db.all<Character[]>(
        `SELECT * FROM characters 
         WHERE project_id = ? AND (name LIKE ? OR description LIKE ?)
         ORDER BY name`,
        projectId,
        `%${query}%`,
        `%${query}%`
      );
      return characters.map(this.parseCharacter);
    } catch (error) {
      logger.error(`Error searching characters in project ${projectId}:`, error);
      throw error;
    }
  }

  private parseCharacter(character: Character): Character {
    return {
      ...character,
      traits: character.traits ? JSON.parse(character.traits as unknown as string) : undefined,
      relationships: character.relationships ? JSON.parse(character.relationships as unknown as string) : undefined,
    };
  }
} 