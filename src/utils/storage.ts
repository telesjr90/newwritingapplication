import { createHash } from 'crypto';
import { ipcRenderer } from 'electron';

export interface StorageOptions {
  maxVersions?: number;
  backupInterval?: number;
  compressionEnabled?: boolean;
}

export class Storage {
  private maxVersions: number;
  private backupInterval: number;
  private compressionEnabled: boolean;
  private lastBackupTime: { [key: number]: number } = {};

  constructor(options: StorageOptions = {}) {
    this.maxVersions = options.maxVersions || 50;
    this.backupInterval = options.backupInterval || 3600000; // 1 hour
    this.compressionEnabled = options.compressionEnabled || false;
  }

  private async generateHash(content: string): Promise<string> {
    return createHash('sha256').update(content).digest('hex');
  }

  async saveProject(projectId: number, content: string): Promise<void> {
    try {
      const timestamp = Date.now();
      const hash = await this.generateHash(content);
      const fileName = `${timestamp}_${hash}.txt`;

      // Save content
      await ipcRenderer.invoke('file:write', {
        projectId,
        fileName,
        content,
        compressed: this.compressionEnabled,
      });

      // Update latest version pointer
      await ipcRenderer.invoke('file:write', {
        projectId,
        fileName: 'latest.txt',
        content: fileName,
      });

      // Clean up old versions
      await this.cleanupOldVersions(projectId);

      // Check if backup is needed
      await this.checkAndCreateBackup(projectId);
    } catch (error) {
      console.error('Failed to save project:', error);
      throw error;
    }
  }

  async loadProject(projectId: number): Promise<string> {
    try {
      // Read latest version pointer
      const latestVersion = await ipcRenderer.invoke('file:read', {
        projectId,
        fileName: 'latest.txt',
      });

      // Read content
      return await ipcRenderer.invoke('file:read', {
        projectId,
        fileName: latestVersion,
        compressed: this.compressionEnabled,
      });
    } catch (error) {
      console.error('Failed to load project:', error);
      throw error;
    }
  }

  async listVersions(projectId: number): Promise<string[]> {
    try {
      const files = await ipcRenderer.invoke('file:list', { projectId });
      return files.filter((f: string) => f !== 'latest.txt');
    } catch (error) {
      console.error('Failed to list versions:', error);
      throw error;
    }
  }

  private async cleanupOldVersions(projectId: number): Promise<void> {
    try {
      const versions = await this.listVersions(projectId);
      if (versions.length > this.maxVersions) {
        const versionsToDelete = versions.sort().slice(0, versions.length - this.maxVersions);

        for (const version of versionsToDelete) {
          await ipcRenderer.invoke('file:delete', {
            projectId,
            fileName: version,
          });
        }
      }
    } catch (error) {
      console.error('Failed to cleanup old versions:', error);
      // Don't throw error as this is a maintenance operation
    }
  }

  private async checkAndCreateBackup(projectId: number): Promise<void> {
    const now = Date.now();
    const lastBackup = this.lastBackupTime[projectId] || 0;

    if (now - lastBackup >= this.backupInterval) {
      try {
        await ipcRenderer.invoke('backup:create', { projectId });
        this.lastBackupTime[projectId] = now;
      } catch (error) {
        console.error('Failed to create backup:', error);
        // Don't throw error as backup is a secondary operation
      }
    }
  }

  async restoreVersion(projectId: number, versionFileName: string): Promise<void> {
    try {
      // Read version content
      const content = await ipcRenderer.invoke('file:read', {
        projectId,
        fileName: versionFileName,
        compressed: this.compressionEnabled,
      });

      // Save as new version
      await this.saveProject(projectId, content);
    } catch (error) {
      console.error('Failed to restore version:', error);
      throw error;
    }
  }

  async deleteProject(projectId: number): Promise<void> {
    try {
      await ipcRenderer.invoke('file:deleteProject', { projectId });
      delete this.lastBackupTime[projectId];
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  }
}
