import { FileSystemService } from '../core/fileSystem';
import { promises as fs } from 'fs';
import { join } from 'path';
import { app } from 'electron';

jest.mock('fs', () => ({
  promises: {
    mkdir: jest.fn(),
    readdir: jest.fn(),
    readFile: jest.fn(),
    writeFile: jest.fn(),
    unlink: jest.fn(),
    rename: jest.fn(),
    copyFile: jest.fn(),
    stat: jest.fn()
  }
}));

jest.mock('electron', () => ({
  app: {
    getPath: jest.fn()
  }
}));

describe('FileSystemService', () => {
  let fileSystem: FileSystemService;
  const mockBasePath = '/mock/base/path';
  const mockBackupPath = '/mock/backup/path';

  beforeEach(() => {
    jest.clearAllMocks();
    (app.getPath as jest.Mock).mockReturnValue('/mock/user/data');
    fileSystem = new FileSystemService({ basePath: mockBasePath });
  });

  describe('initialization', () => {
    it('should create necessary directories on initialize', async () => {
      await fileSystem.initialize();

      expect(fs.mkdir).toHaveBeenCalledWith(mockBasePath, { recursive: true });
      expect(fs.mkdir).toHaveBeenCalledWith(expect.stringContaining('backups'), { recursive: true });
    });
  });

  describe('file operations', () => {
    const testPath = 'test.txt';
    const testContent = 'test content';

    beforeEach(async () => {
      await fileSystem.initialize();
    });

    it('should read file content', async () => {
      (fs.readFile as jest.Mock).mockResolvedValue(testContent);

      const content = await fileSystem.readFile(testPath);

      expect(content).toBe(testContent);
      expect(fs.readFile).toHaveBeenCalledWith(
        join(mockBasePath, testPath),
        'utf-8'
      );
    });

    it('should write file content with verification', async () => {
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(testContent);
      (fs.rename as jest.Mock).mockResolvedValue(undefined);
      (fs.stat as jest.Mock).mockResolvedValue({
        birthtime: new Date(),
        mtime: new Date(),
        size: testContent.length
      });

      await fileSystem.writeFile(testPath, testContent);

      expect(fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('.tmp'),
        testContent,
        'utf-8'
      );
      expect(fs.rename).toHaveBeenCalled();
    });

    it('should throw error if write verification fails', async () => {
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue('different content');
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);

      await expect(fileSystem.writeFile(testPath, testContent))
        .rejects
        .toThrow('File write verification failed');

      expect(fs.unlink).toHaveBeenCalled();
    });

    it('should delete file', async () => {
      await fileSystem.deleteFile(testPath);

      expect(fs.unlink).toHaveBeenCalledWith(
        join(mockBasePath, testPath)
      );
    });
  });

  describe('backup operations', () => {
    const testPath = 'test.txt';
    const testContent = 'test content';

    beforeEach(async () => {
      await fileSystem.initialize();
      (fs.stat as jest.Mock).mockResolvedValue({
        birthtime: new Date(),
        mtime: new Date(),
        size: testContent.length
      });
    });

    it('should create backup with metadata', async () => {
      (fs.readdir as jest.Mock).mockResolvedValue([]);
      (fs.readFile as jest.Mock).mockResolvedValue(testContent);
      (fs.copyFile as jest.Mock).mockResolvedValue(undefined);

      const backup = await fileSystem.backup(testPath);

      expect(backup.originalId).toBeDefined();
      expect(backup.backupNumber).toBe(1);
      expect(fs.copyFile).toHaveBeenCalled();
    });

    it('should clean up old backups', async () => {
      const mockBackups = Array.from({ length: 15 }, (_, i) => `${testPath}.${i + 1}`);
      (fs.readdir as jest.Mock).mockResolvedValue(mockBackups);
      (fs.readFile as jest.Mock).mockResolvedValue(testContent);
      (fs.copyFile as jest.Mock).mockResolvedValue(undefined);

      await fileSystem.backup(testPath);

      // Should delete backups beyond the limit (default 10)
      expect(fs.unlink).toHaveBeenCalledTimes(5);
    });

    it('should restore from backup', async () => {
      const backupNumber = 1;
      (fs.copyFile as jest.Mock).mockResolvedValue(undefined);

      await fileSystem.restore(testPath, backupNumber);

      expect(fs.copyFile).toHaveBeenCalledWith(
        join(mockBackupPath, `${testPath}.${backupNumber}`),
        join(mockBasePath, testPath)
      );
    });
  });

  describe('metadata operations', () => {
    const testPath = 'test.txt';
    const testContent = 'test content';

    beforeEach(async () => {
      await fileSystem.initialize();
      (fs.stat as jest.Mock).mockResolvedValue({
        birthtime: new Date(),
        mtime: new Date(),
        size: testContent.length
      });
    });

    it('should list files with metadata', async () => {
      const mockFiles = ['file1.txt', 'file2.txt'];
      (fs.readdir as jest.Mock).mockResolvedValue(mockFiles);
      (fs.readFile as jest.Mock).mockResolvedValue(JSON.stringify({
        id: 'test-id',
        path: testPath,
        name: testPath,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
        size: testContent.length,
        hash: 'test-hash'
      }));

      const files = await fileSystem.listFiles();

      expect(files).toHaveLength(2);
      expect(files[0].id).toBeDefined();
      expect(files[0].createdAt).toBeInstanceOf(Date);
      expect(files[0].modifiedAt).toBeInstanceOf(Date);
    });
  });
}); 