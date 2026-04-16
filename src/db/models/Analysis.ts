import { Database } from 'sqlite';
import { getDatabase } from '../connection';
import { createLogger } from '../../utils/logger';

const logger = createLogger('Analysis');

export type AnalysisType = 'character' | 'plot' | 'theme' | 'structure' | 'style';

export interface AnalysisMetadata {
  version: string;
  duration: number;
  wordCount: number;
  confidence: number;
  parameters?: Record<string, any>;
}

export interface Analysis {
  id: number;
  project_id: number;
  type: AnalysisType;
  results: any;
  metadata: AnalysisMetadata;
  created_at: string;
  updated_at: string;
}

export class AnalysisModel {
  private db: Database;

  constructor() {
    this.db = getDatabase();
  }

  async create(data: Omit<Analysis, 'id' | 'created_at' | 'updated_at'>): Promise<Analysis> {
    try {
      const { project_id, type, results, metadata } = data;
      const result = await this.db.run(
        `INSERT INTO analysis_results (project_id, type, results, metadata)
         VALUES (?, ?, ?, ?)`,
        project_id,
        type,
        JSON.stringify(results),
        JSON.stringify(metadata)
      );

      if (result.lastID) {
        return this.getById(result.lastID);
      }
      throw new Error('Failed to create analysis');
    } catch (error) {
      logger.error('Error creating analysis:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Analysis> {
    try {
      const analysis = await this.db.get<Analysis>('SELECT * FROM analysis_results WHERE id = ?', id);
      if (!analysis) {
        throw new Error(`Analysis with id ${id} not found`);
      }
      return this.parseAnalysis(analysis);
    } catch (error) {
      logger.error(`Error getting analysis ${id}:`, error);
      throw error;
    }
  }

  async getByProjectId(projectId: number): Promise<Analysis[]> {
    try {
      const analyses = await this.db.all<Analysis[]>(
        'SELECT * FROM analysis_results WHERE project_id = ? ORDER BY created_at DESC',
        projectId
      );
      return analyses.map(this.parseAnalysis);
    } catch (error) {
      logger.error(`Error getting analyses for project ${projectId}:`, error);
      throw error;
    }
  }

  async getLatestByProjectId(projectId: number, type: AnalysisType): Promise<Analysis | null> {
    try {
      const analysis = await this.db.get<Analysis>(
        `SELECT * FROM analysis_results 
         WHERE project_id = ? AND type = ?
         ORDER BY created_at DESC LIMIT 1`,
        projectId,
        type
      );
      return analysis ? this.parseAnalysis(analysis) : null;
    } catch (error) {
      logger.error(`Error getting latest ${type} analysis for project ${projectId}:`, error);
      throw error;
    }
  }

  async update(id: number, data: Partial<Omit<Analysis, 'id' | 'created_at' | 'updated_at'>>): Promise<Analysis> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(['results', 'metadata'].includes(key) ? JSON.stringify(value) : value);
        }
      });

      if (updates.length === 0) {
        return this.getById(id);
      }

      values.push(id);
      await this.db.run(
        `UPDATE analysis_results SET ${updates.join(', ')} WHERE id = ?`,
        ...values
      );

      return this.getById(id);
    } catch (error) {
      logger.error(`Error updating analysis ${id}:`, error);
      throw error;
    }
  }

  async delete(id: number): Promise<void> {
    try {
      const result = await this.db.run('DELETE FROM analysis_results WHERE id = ?', id);
      if (result.changes === 0) {
        throw new Error(`Analysis with id ${id} not found`);
      }
    } catch (error) {
      logger.error(`Error deleting analysis ${id}:`, error);
      throw error;
    }
  }

  async deleteByProjectId(projectId: number): Promise<void> {
    try {
      await this.db.run('DELETE FROM analysis_results WHERE project_id = ?', projectId);
    } catch (error) {
      logger.error(`Error deleting analyses for project ${projectId}:`, error);
      throw error;
    }
  }

  private parseAnalysis(analysis: Analysis): Analysis {
    return {
      ...analysis,
      results: typeof analysis.results === 'string' ? JSON.parse(analysis.results) : analysis.results,
      metadata: typeof analysis.metadata === 'string' ? JSON.parse(analysis.metadata) : analysis.metadata,
    };
  }
} 