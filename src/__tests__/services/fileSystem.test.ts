import { FileSystemService } from '../../main/services/fileSystem';
import { promises as fs } from 'fs';
import { join } from 'path';
import { app } from 'electron';

jest.mock('electron', () => ({
  app: {
    getPath: jest.fn(() => '/test/path')
  }
}));

describe('FileSystemService', () => {
  let fileSystem: FileSystemService;
  const projectId = 1;
  const testContent = 'Test content';
  const testFileName = 'test.txt';

  beforeEach(() => {
    jest.clearAllMocks();
    fileSystem = new FileSystemService();
  });

  describe('File Operations', () => {
    test('should write and read file successfully', async () => {
      await fileSystem.writeFile(projectId, testFileName, testContent);
      const content = await fileSystem.readFile(projectId, testFileName);
      expect(content).toBe(testContent);
    });

    test('should write and read compressed file successfully', async () => {
      await fileSystem.writeFile(projectId, testFileName, testContent, true);
      const content = await fileSystem.readFile(projectId, testFileName, true);
      expect(content).toBe(testContent);
    });

    test('should list files in project directory', async () => {
      await fileSystem.writeFile(projectId, testFileName, testContent);
      const files = await fileSystem.listFiles(projectId);
      expect(files).toContain(testFileName);
    });

    test('should delete file successfully', async () => {
      await fileSystem.writeFile(projectId, testFileName, testContent);
      await fileSystem.deleteFile(projectId, testFileName);
      const files = await fileSystem.listFiles(projectId);
      expect(files).not.toContain(testFileName);
    });

    test('should handle file not found error gracefully', async () => {
      await expect(
        fileSystem.readFile(projectId, 'nonexistent.txt')
      ).rejects.toThrow();
    });
  });

  describe('Project Operations', () => {
    test('should delete project and its backups', async () => {
      await fileSystem.writeFile(projectId, testFileName, testContent);
      await fileSystem.createBackup(projectId, 'backup.gz');
      await fileSystem.deleteProject(projectId);

      const projectFiles = await fileSystem.listFiles(projectId);
      const backupFiles = await fileSystem.listBackups(projectId);

      expect(projectFiles).toHaveLength(0);
      expect(backupFiles).toHaveLength(0);
    });
  });

  describe('Backup Operations', () => {
    const backupFileName = 'backup.gz';

    test('should create and restore backup successfully', async () => {
      await fileSystem.writeFile(projectId, 'latest.txt', testContent);
      await fileSystem.createBackup(projectId, backupFileName);

      const backups = await fileSystem.listBackups(projectId);
      expect(backups).toContain(backupFileName);

      const restoredContent = await fileSystem.restoreBackup(
        projectId,
        backupFileName
      );
      expect(restoredContent).toBe(testContent);
    });

    test('should list backups correctly', async () => {
      await fileSystem.writeFile(projectId, 'latest.txt', testContent);
      await fileSystem.createBackup(projectId, backupFileName);

      const backups = await fileSystem.listBackups(projectId);
      expect(backups).toHaveLength(1);
      expect(backups[0]).toBe(backupFileName);
    });

    test('should delete backup successfully', async () => {
      await fileSystem.writeFile(projectId, 'latest.txt', testContent);
      await fileSystem.createBackup(projectId, backupFileName);
      await fileSystem.deleteBackup(projectId, backupFileName);

      const backups = await fileSystem.listBackups(projectId);
      expect(backups).not.toContain(backupFileName);
    });

    test('should handle backup not found error gracefully', async () => {
      await expect(
        fileSystem.restoreBackup(projectId, 'nonexistent.gz')
      ).rejects.toThrow();
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid project ID', async () => {
      await expect(
        fileSystem.writeFile(-1, testFileName, testContent)
      ).rejects.toThrow();
    });

    test('should handle invalid file name', async () => {
      await expect(
        fileSystem.writeFile(projectId, '', testContent)
      ).rejects.toThrow();
    });

    test('should handle file system errors gracefully', async () => {
      jest.spyOn(fs, 'writeFile').mockRejectedValue(new Error('Write error'));
      await expect(
        fileSystem.writeFile(projectId, testFileName, testContent)
      ).rejects.toThrow('Write error');
    });
  });

  describe('Path Management', () => {
    test('should create project and backup directories on initialization', async () => {
      const projectsPath = join('/test/path', 'projects');
      const backupsPath = join('/test/path', 'backups');

      expect(fs.mkdir).toHaveBeenCalledWith(projectsPath, { recursive: true });
      expect(fs.mkdir).toHaveBeenCalledWith(backupsPath, { recursive: true });
    });

    test('should handle path creation errors gracefully', async () => {
      jest.spyOn(fs, 'mkdir').mockRejectedValue(new Error('Path error'));
      await expect(new FileSystemService()).rejects.toThrow('Path error');
    });
  });
}); 