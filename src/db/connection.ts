import { app } from 'electron';
import { join } from 'path';
import { Database, open } from 'sqlite';
import sqlite3 from 'sqlite3';
import { Logger } from '../logging/logger';

export class DatabaseConnection {
  private static instance: Database | null = null;
  private static dbPath: string;

  private constructor() {}

  public static async initialize(): Promise<void> {
    try {
      if (!DatabaseConnection.instance) {
        const userDataPath = app.getPath('userData');
        DatabaseConnection.dbPath = join(userDataPath, 'writing-assistant.db');

        Logger.info('Initializing database connection', { path: DatabaseConnection.dbPath });

        DatabaseConnection.instance = await open({
          filename: DatabaseConnection.dbPath,
          driver: sqlite3.Database,
        });

        await DatabaseConnection.setupDatabase();
        Logger.info('Database initialized successfully');
      }
    } catch (error) {
      Logger.error('Failed to initialize database', { error });
      throw new Error('Database initialization failed');
    }
  }

  private static async setupDatabase(): Promise<void> {
    if (!DatabaseConnection.instance) {
      throw new Error('Database not initialized');
    }

    try {
      // Enable foreign keys
      await DatabaseConnection.instance.run('PRAGMA foreign_keys = ON');

      // Create tables
      await DatabaseConnection.instance.exec(`
        CREATE TABLE IF NOT EXISTS projects (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS characters (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          role TEXT,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS relationships (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          character1_id INTEGER NOT NULL,
          character2_id INTEGER NOT NULL,
          relationship_type TEXT NOT NULL,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
          FOREIGN KEY (character1_id) REFERENCES characters(id) ON DELETE CASCADE,
          FOREIGN KEY (character2_id) REFERENCES characters(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS analysis_results (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          analysis_type TEXT NOT NULL,
          result JSON NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS story_elements (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          element_type TEXT NOT NULL,
          name TEXT NOT NULL,
          content TEXT,
          metadata JSON,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );
      `);

      Logger.info('Database schema setup completed');
    } catch (error) {
      Logger.error('Failed to setup database schema', { error });
      throw new Error('Database schema setup failed');
    }
  }

  public static async getInstance(): Promise<Database> {
    if (!DatabaseConnection.instance) {
      await DatabaseConnection.initialize();
    }
    return DatabaseConnection.instance!;
  }

  public static async close(): Promise<void> {
    try {
      if (DatabaseConnection.instance) {
        await DatabaseConnection.instance.close();
        DatabaseConnection.instance = null;
        Logger.info('Database connection closed');
      }
    } catch (error) {
      Logger.error('Failed to close database connection', { error });
      throw new Error('Failed to close database connection');
    }
  }

  public static async runWithTransaction<T>(
    callback: (db: Database) => Promise<T>
  ): Promise<T> {
    const db = await DatabaseConnection.getInstance();

    try {
      await db.run('BEGIN TRANSACTION');
      const result = await callback(db);
      await db.run('COMMIT');
      return result;
    } catch (error) {
      await db.run('ROLLBACK');
      Logger.error('Transaction failed, rolling back', { error });
      throw error;
    }
  }
}
