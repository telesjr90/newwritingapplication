import { Storage, StorageOptions } from '../core/storage';
import { ipcRenderer } from 'electron';

jest.mock('electron', () => ({
  ipcRenderer: {
    invoke: jest.fn()
  }
}));

describe('Storage', () => {
  let storage: Storage;
  const projectId = 1;
  const content = 'Test content';
  const defaultOptions: StorageOptions = {
    maxVersions: 5,
    backupInterval: 3600000,
    compressionEnabled: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    storage = new Storage(defaultOptions);
  });

  describe('Project Operations', () => {
    test('should save project successfully', async () => {
      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith(
        'file:write',
        expect.objectContaining({
          projectId,
          content,
          compressed: false
        })
      );
    });

    test('should load project successfully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'file:read' && args.fileName === 'latest.txt') {
          return 'latest_version.txt';
        }
        if (channel === 'file:read') {
          return content;
        }
        return undefined;
      });

      const loadedContent = await storage.loadProject(projectId);
      expect(loadedContent).toBe(content);
    });

    test('should handle save error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Save error')
      );
      await expect(storage.saveProject(projectId, content)).rejects.toThrow(
        'Save error'
      );
    });

    test('should handle load error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Load error')
      );
      await expect(storage.loadProject(projectId)).rejects.toThrow('Load error');
    });
  });

  describe('Version Management', () => {
    const mockVersions = [
      '1000_hash1.txt',
      '2000_hash2.txt',
      '3000_hash3.txt'
    ];

    beforeEach(() => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'file:list') {
          return [...mockVersions, 'latest.txt'];
        }
        return undefined;
      });
    });

    test('should list versions successfully', async () => {
      const versions = await storage.listVersions(projectId);
      expect(versions).toEqual(mockVersions);
      expect(versions).not.toContain('latest.txt');
    });

    test('should restore version successfully', async () => {
      const versionFileName = '1000_hash1.txt';
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'file:read') {
          return content;
        }
        return undefined;
      });

      await storage.restoreVersion(projectId, versionFileName);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('file:read', {
        projectId,
        fileName: versionFileName,
        compressed: false
      });
    });

    test('should clean up old versions', async () => {
      const manyVersions = Array.from({ length: 10 }, (_, i) => 
        `${1000 + i}_hash${i}.txt`
      );
      (ipcRenderer.invoke as jest.Mock)
        .mockResolvedValueOnce([...manyVersions, 'latest.txt'])
        .mockResolvedValue(undefined);

      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith(
        'file:delete',
        expect.any(Object)
      );
    });
  });

  describe('Backup Integration', () => {
    test('should create backup when interval elapsed', async () => {
      const storage = new Storage({
        ...defaultOptions,
        backupInterval: 1000
      });

      // First save
      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).not.toHaveBeenCalledWith(
        'backup:create',
        expect.any(Object)
      );

      // Wait for interval
      jest.advanceTimersByTime(1500);

      // Second save
      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith(
        'backup:create',
        expect.any(Object)
      );
    });

    test('should not create backup before interval', async () => {
      const storage = new Storage({
        ...defaultOptions,
        backupInterval: 5000
      });

      // First save
      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).not.toHaveBeenCalledWith(
        'backup:create',
        expect.any(Object)
      );

      // Wait less than interval
      jest.advanceTimersByTime(2000);

      // Second save
      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).not.toHaveBeenCalledWith(
        'backup:create',
        expect.any(Object)
      );
    });

    test('should handle backup creation error gracefully', async () => {
      const storage = new Storage({
        ...defaultOptions,
        backupInterval: 1000
      });

      (ipcRenderer.invoke as jest.Mock)
        .mockResolvedValueOnce(undefined) // file:write
        .mockRejectedValue(new Error('Backup error')); // backup:create

      jest.advanceTimersByTime(1500);
      await storage.saveProject(projectId, content);
      // Should not throw error as backup is a secondary operation
      expect(ipcRenderer.invoke).toHaveBeenCalled();
    });
  });

  describe('Compression', () => {
    test('should handle compressed storage', async () => {
      const storage = new Storage({
        ...defaultOptions,
        compressionEnabled: true
      });

      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith(
        'file:write',
        expect.objectContaining({
          compressed: true
        })
      );
    });

    test('should read compressed content', async () => {
      const storage = new Storage({
        ...defaultOptions,
        compressionEnabled: true
      });

      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'file:read' && args.fileName === 'latest.txt') {
          return 'latest_version.txt';
        }
        if (channel === 'file:read') {
          return content;
        }
        return undefined;
      });

      const loadedContent = await storage.loadProject(projectId);
      expect(loadedContent).toBe(content);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith(
        'file:read',
        expect.objectContaining({
          compressed: true
        })
      );
    });
  });

  describe('Project Deletion', () => {
    test('should delete project successfully', async () => {
      await storage.deleteProject(projectId);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('file:deleteProject', {
        projectId
      });
    });

    test('should handle delete error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Delete error')
      );
      await expect(storage.deleteProject(projectId)).rejects.toThrow(
        'Delete error'
      );
    });

    test('should clear backup timing on deletion', async () => {
      // Save project to set backup timing
      await storage.saveProject(projectId, content);
      jest.advanceTimersByTime(1500);

      // Delete project
      await storage.deleteProject(projectId);

      // Save new content - should not trigger backup
      await storage.saveProject(projectId, content);
      expect(ipcRenderer.invoke).not.toHaveBeenCalledWith(
        'backup:create',
        expect.any(Object)
      );
    });
  });
}); 