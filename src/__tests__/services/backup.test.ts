import { BackupService } from '../core/backup';
import { ipcRenderer } from 'electron';

jest.mock('electron', () => ({
  ipcRenderer: {
    invoke: jest.fn()
  }
}));

describe('BackupService', () => {
  let backupService: BackupService;
  const projectId = 1;
  const mockContent = 'Test content';

  beforeEach(() => {
    jest.clearAllMocks();
    backupService = new BackupService({
      maxBackups: 5,
      compressionLevel: 6,
      retentionDays: 7
    });
  });

  describe('Backup Creation', () => {
    beforeEach(() => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'file:read') {
          return mockContent;
        }
        return undefined;
      });
    });

    test('should create backup successfully', async () => {
      await backupService.createBackup(projectId);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('file:read', {
        projectId,
        fileName: 'latest.txt'
      });
      expect(ipcRenderer.invoke).toHaveBeenCalledWith(
        'backup:createWriteStream',
        expect.any(Object)
      );
    });

    test('should handle backup creation error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Backup error')
      );
      await expect(backupService.createBackup(projectId)).rejects.toThrow(
        'Backup error'
      );
    });
  });

  describe('Backup Restoration', () => {
    const backupFileName = 'backup_123.gz';

    beforeEach(() => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'backup:read') {
          return mockContent;
        }
        return undefined;
      });
    });

    test('should restore backup successfully', async () => {
      await backupService.restoreBackup(projectId, backupFileName);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('backup:read', {
        projectId,
        fileName: backupFileName
      });
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('file:write', {
        projectId,
        fileName: 'latest.txt',
        content: mockContent
      });
    });

    test('should handle restore error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Restore error')
      );
      await expect(
        backupService.restoreBackup(projectId, backupFileName)
      ).rejects.toThrow('Restore error');
    });
  });

  describe('Backup Management', () => {
    const mockBackups = [
      'backup_123.gz',
      'backup_456.gz',
      'backup_789.gz'
    ];

    beforeEach(() => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'backup:list') {
          return mockBackups;
        }
        return undefined;
      });
    });

    test('should list backups successfully', async () => {
      const backups = await backupService.listBackups(projectId);
      expect(backups).toEqual(mockBackups);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('backup:list', {
        projectId
      });
    });

    test('should handle empty backup list', async () => {
      (ipcRenderer.invoke as jest.Mock).mockResolvedValue([]);
      const backups = await backupService.listBackups(projectId);
      expect(backups).toEqual([]);
    });

    test('should delete backup successfully', async () => {
      const backupFileName = 'backup_123.gz';
      await backupService.deleteBackup(projectId, backupFileName);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('backup:delete', {
        projectId,
        fileName: backupFileName
      });
    });

    test('should handle delete error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Delete error')
      );
      await expect(
        backupService.deleteBackup(projectId, 'backup_123.gz')
      ).rejects.toThrow('Delete error');
    });
  });

  describe('Backup Verification', () => {
    const backupFileName = 'backup_123.gz';

    beforeEach(() => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'backup:read' || channel === 'file:read') {
          return mockContent;
        }
        return undefined;
      });
    });

    test('should verify backup successfully', async () => {
      const isValid = await backupService.verifyBackup(projectId, backupFileName);
      expect(isValid).toBe(true);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('backup:read', {
        projectId,
        fileName: backupFileName
      });
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('file:read', {
        projectId,
        fileName: 'latest.txt'
      });
    });

    test('should detect backup mismatch', async () => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'backup:read') {
          return 'Different content';
        }
        return mockContent;
      });
      const isValid = await backupService.verifyBackup(projectId, backupFileName);
      expect(isValid).toBe(false);
    });

    test('should handle verification error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock).mockRejectedValue(
        new Error('Verification error')
      );
      const isValid = await backupService.verifyBackup(projectId, backupFileName);
      expect(isValid).toBe(false);
    });
  });

  describe('Cleanup Operations', () => {
    const oldBackups = [
      'backup_1000.gz',
      'backup_2000.gz',
      'backup_3000.gz',
      'backup_4000.gz',
      'backup_5000.gz',
      'backup_6000.gz'
    ];

    beforeEach(() => {
      (ipcRenderer.invoke as jest.Mock).mockImplementation(async (channel, args) => {
        if (channel === 'backup:list') {
          return oldBackups;
        }
        return undefined;
      });
    });

    test('should clean up old backups successfully', async () => {
      await backupService.createBackup(projectId);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('backup:delete', expect.any(Object));
    });

    test('should respect maxBackups limit', async () => {
      const service = new BackupService({ maxBackups: 3 });
      await service.createBackup(projectId);
      expect(ipcRenderer.invoke).toHaveBeenCalledTimes(oldBackups.length + 2);
    });

    test('should handle cleanup error gracefully', async () => {
      (ipcRenderer.invoke as jest.Mock)
        .mockResolvedValueOnce(oldBackups)
        .mockRejectedValue(new Error('Cleanup error'));
      await backupService.createBackup(projectId);
      // Should not throw error as cleanup is a maintenance operation
      expect(ipcRenderer.invoke).toHaveBeenCalled();
    });
  });
}); 