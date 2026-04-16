import { promises as fs } from 'fs';
import { join } from 'path';
import { app } from 'electron';
import { getDatabase, initializeDatabase, closeDatabase } from '../../db/connection';
import { FileSystem } from '../../../electron/fileSystem';
import { diagnostics } from '../core/diagnostics';
import { updateManager } from '../../../electron/updater';

describe('Local Infrastructure Integration Tests', () => {
  let fileSystem: FileSystem;
  let testContent: string;

  beforeAll(async () => {
    // Initialize components
    await initializeDatabase();
    fileSystem = new FileSystem();
    await fileSystem.initialize();
    await diagnostics.initialize();

    // Read test content
    testContent = await fs.readFile('test-data/prologue.txt', 'utf-8');
  });

  afterAll(async () => {
    await closeDatabase();
  });

  describe('Database Operations', () => {
    test('should store and retrieve project', async () => {
      const db = getDatabase();
      
      // Insert project
      const result = await db.run(
        'INSERT INTO projects (title, content) VALUES (?, ?)',
        ['Test Project', testContent]
      );

      // Retrieve project
      const project = await db.get(
        'SELECT * FROM projects WHERE id = ?',
        [result.lastID]
      );

      expect(project).toBeTruthy();
      expect(project.title).toBe('Test Project');
      expect(project.content).toBe(testContent);
    });

    test('should handle transactions', async () => {
      const db = getDatabase();
      
      await db.run('BEGIN TRANSACTION');
      try {
        await db.run(
          'INSERT INTO projects (title, content) VALUES (?, ?)',
          ['Transaction Test', testContent]
        );
        await db.run('COMMIT');
      } catch (error) {
        await db.run('ROLLBACK');
        throw error;
      }

      const project = await db.get(
        'SELECT * FROM projects WHERE title = ?',
        ['Transaction Test']
      );
      expect(project).toBeTruthy();
    });
  });

  describe('File System Operations', () => {
    test('should handle large file operations', async () => {
      const projectId = 1;
      await fileSystem.saveProject(projectId, testContent);
      const loadedContent = await fileSystem.loadProject(projectId);
      expect(loadedContent).toBe(testContent);
    });

    test('should maintain version history', async () => {
      const projectId = 2;
      await fileSystem.saveProject(projectId, 'Version 1');
      await fileSystem.saveProject(projectId, 'Version 2');
      const versions = await fileSystem.listProjectVersions(projectId);
      expect(versions.length).toBe(2);
    });
  });

  describe('Diagnostics', () => {
    test('should collect system metrics', async () => {
      const metrics = await diagnostics.collectMetrics();
      expect(metrics.timestamp).toBeTruthy();
      expect(metrics.memory).toBeTruthy();
      expect(metrics.cpu).toBeTruthy();
    });

    test('should perform health check', async () => {
      const isHealthy = await diagnostics.checkHealth();
      expect(isHealthy).toBe(true);
    });
  });

  describe('Update System', () => {
    test('should check for updates', async () => {
      // Mock app.isPackaged to true for testing
      jest.spyOn(app, 'isPackaged', 'get').mockReturnValue(true);
      
      // This should not throw
      await expect(updateManager.checkForUpdates()).resolves.not.toThrow();
    });
  });
}); 