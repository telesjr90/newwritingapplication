import { FileSystem } from '../../../electron/fileSystem';
import { promises as fs } from 'fs';
import { join } from 'path';
import { app } from 'electron';

describe('FileSystem Integration Tests', () => {
  let fileSystem: FileSystem;
  const testContent = 'Test content';
  const projectId = 1;

  beforeAll(async () => {
    fileSystem = new FileSystem();
    await fileSystem.initialize();
  });

  beforeEach(async () => {
    // Clean up test directories
    const basePath = join(app.getPath('userData'), 'projects');
    const backupPath = join(app.getPath('userData'), 'backups');
    await fs.rm(basePath, { recursive: true, force: true });
    await fs.rm(backupPath, { recursive: true, force: true });
    await fileSystem.initialize();
  });

  test('should save and load project content', async () => {
    // Save project
    await fileSystem.saveProject(projectId, testContent);

    // Load project
    const loadedContent = await fileSystem.loadProject(projectId);
    expect(loadedContent).toBe(testContent);
  });

  test('should maintain version history', async () => {
    // Save multiple versions
    await fileSystem.saveProject(projectId, 'Version 1');
    await fileSystem.saveProject(projectId, 'Version 2');
    await fileSystem.saveProject(projectId, 'Version 3');

    // List versions
    const versions = await fileSystem.listProjectVersions(projectId);
    expect(versions.length).toBe(3);
  });

  test('should create backups', async () => {
    // Save project and create backup
    await fileSystem.saveProject(projectId, testContent);
    await fileSystem.createBackup(projectId);

    // Verify backup exists
    const backupPath = join(app.getPath('userData'), 'backups', projectId.toString());
    const backupExists = await fs.access(backupPath)
      .then(() => true)
      .catch(() => false);
    
    expect(backupExists).toBe(true);
  });

  test('should handle large files', async () => {
    // Read prologue.txt
    const prologue = await fs.readFile('test-data/prologue.txt', 'utf-8');
    
    // Save and load large file
    await fileSystem.saveProject(projectId, prologue);
    const loadedContent = await fileSystem.loadProject(projectId);
    
    expect(loadedContent).toBe(prologue);
  });

  test('should handle concurrent operations', async () => {
    // Perform multiple operations concurrently
    const operations = Array(5).fill(null).map((_, index) => 
      fileSystem.saveProject(projectId + index, `Content ${index}`)
    );

    await expect(Promise.all(operations)).resolves.not.toThrow();
  });
}); 