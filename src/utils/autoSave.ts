import { Project } from '@/types/project';
import { app } from 'electron';
import fs from 'fs/promises';
import { join } from 'path';
import { backup } from '@/utils/backup';
import { createLogger } from '@/utils/logger';
import { storage } from '@/utils/storage';

const logger = createLogger('autoSave');

export interface AutoSaveConfig {
  enabled: boolean;
  interval: number;
  backupInterval: number;
  maxVersions: number;
}

interface VersionInfo {
  timestamp: number;
  path: string;
  size: number;
}

const MAX_VERSIONS = 10;
const MAX_VERSION_AGE_DAYS = 30;

async function cleanupVersions(versionsDir: string): Promise<void> {
  try {
    const files = await fs.readdir(versionsDir);
    const versionInfos: VersionInfo[] = await Promise.all(
      files.map(async (file) => {
        const filePath = join(versionsDir, file);
        const stats = await fs.stat(filePath);
        return {
          timestamp: stats.mtimeMs,
          path: filePath,
          size: stats.size
        };
      })
    );

    // Sort versions by timestamp (newest first)
    versionInfos.sort((a, b) => b.timestamp - a.timestamp);

    // Keep only MAX_VERSIONS number of recent versions
    const versionsToDelete = versionInfos.slice(MAX_VERSIONS);

    // Also delete versions older than MAX_VERSION_AGE_DAYS
    const oldestAllowedTime = Date.now() - (MAX_VERSION_AGE_DAYS * 24 * 60 * 60 * 1000);
    const oldVersions = versionInfos.filter(v => v.timestamp < oldestAllowedTime);

    // Combine lists and remove duplicates
    const allVersionsToDelete = [...new Set([...versionsToDelete, ...oldVersions])];

    // Delete old versions
    await Promise.all(
      allVersionsToDelete.map(version => fs.unlink(version.path))
    );

    logger.info(`Cleaned up ${allVersionsToDelete.length} old versions`);
  } catch (error) {
    logger.error('Error cleaning up versions:', error);
  }
}

export class AutoSave {
  private static instance: AutoSave;
  private saveTimers: Map<number, NodeJS.Timeout>;
  private backupTimers: Map<number, NodeJS.Timeout>;
  private pendingChanges: Map<number, Project>;
  private config: AutoSaveConfig;
  private versionsDir: string;

  private constructor() {
    this.saveTimers = new Map();
    this.backupTimers = new Map();
    this.pendingChanges = new Map();
    this.config = {
      enabled: true,
      interval: 30000, // 30 seconds
      backupInterval: 3600000, // 1 hour
      maxVersions: 50,
    };
    this.versionsDir = join(app.getPath('userData'), 'versions');
    this.initializeVersionsDirectory();
  }

  private async initializeVersionsDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.versionsDir, { recursive: true });
    } catch (error) {
      logger.error('Error creating versions directory:', error);
    }
  }

  public static getInstance(): AutoSave {
    if (!AutoSave.instance) {
      AutoSave.instance = new AutoSave();
    }
    return AutoSave.instance;
  }

  setConfig(config: Partial<AutoSaveConfig>): void {
    this.config = { ...this.config, ...config };
    logger.info('Auto-save configuration updated:', this.config);
  }

  startAutoSave(project: Project): void {
    if (!this.config.enabled) {return;}

    // Clear existing timers
    this.stopAutoSave(project.id);

    // Set up save timer
    const saveTimer = setInterval(async () => {
      try {
        const pendingProject = this.pendingChanges.get(project.id);
        if (pendingProject) {
          await this.saveChanges(pendingProject);
          this.pendingChanges.delete(project.id);
        }
      } catch (error) {
        logger.error(`Auto-save failed for project ${project.id}:`, error);
      }
    }, this.config.interval);

    // Set up backup timer
    const backupTimer = setInterval(async () => {
      try {
        await backup.createBackup(project.id);
      } catch (error) {
        logger.error(`Auto-backup failed for project ${project.id}:`, error);
      }
    }, this.config.backupInterval);

    this.saveTimers.set(project.id, saveTimer);
    this.backupTimers.set(project.id, backupTimer);

    logger.info(`Auto-save started for project ${project.id}`);
  }

  stopAutoSave(projectId: number): void {
    // Clear save timer
    const saveTimer = this.saveTimers.get(projectId);
    if (saveTimer) {
      clearInterval(saveTimer);
      this.saveTimers.delete(projectId);
    }

    // Clear backup timer
    const backupTimer = this.backupTimers.get(projectId);
    if (backupTimer) {
      clearInterval(backupTimer);
      this.backupTimers.delete(projectId);
    }

    // Save any pending changes
    const pendingProject = this.pendingChanges.get(projectId);
    if (pendingProject) {
      this.saveChanges(pendingProject).catch(error => {
        logger.error(`Failed to save pending changes for project ${projectId}:`, error);
      });
      this.pendingChanges.delete(projectId);
    }

    logger.info(`Auto-save stopped for project ${projectId}`);
  }

  queueChanges(project: Project): void {
    if (!this.config.enabled) {return;}

    this.pendingChanges.set(project.id, project);
    logger.debug(`Changes queued for project ${project.id}`);
  }

  private async saveChanges(project: Project): Promise<void> {
    try {
      await storage.saveProject(project);

      // Clean up old versions
      const versions = await storage.getProjectVersions(project.id);
      if (versions.length > this.config.maxVersions) {
        const versionsToKeep = versions
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, this.config.maxVersions);

        const versionsToDelete = versions.filter(
          version => !versionsToKeep.find(keep => keep.id === version.id)
        );

        // Delete old versions
        await Promise.all(
          versionsToDelete.map(async version => {
            try {
              await fs.unlink(version.path);
              logger.info(`Deleted old version: ${version.path}`);
            } catch (error) {
              logger.error(`Failed to delete version: ${version.path}`, error);
            }
          })
        );

        // Also clean up versions older than MAX_VERSION_AGE_DAYS
        const oldestAllowedTime = Date.now() - (MAX_VERSION_AGE_DAYS * 24 * 60 * 60 * 1000);
        const oldVersions = versionsToKeep.filter(v => v.timestamp < oldestAllowedTime);

        await Promise.all(
          oldVersions.map(async version => {
            try {
              await fs.unlink(version.path);
              logger.info(`Deleted old version: ${version.path}`);
            } catch (error) {
              logger.error(`Failed to delete version: ${version.path}`, error);
            }
          })
        );
      }

      logger.info(`Changes saved for project ${project.id}`);
    } catch (error) {
      logger.error(`Failed to save changes for project ${project.id}:`, error);
      throw error;
    }
  }

  async saveAllPending(): Promise<void> {
    const promises = Array.from(this.pendingChanges.values()).map(project =>
      this.saveChanges(project)
    );

    try {
      await Promise.all(promises);
      this.pendingChanges.clear();
      logger.info('All pending changes saved');
    } catch (error) {
      logger.error('Failed to save all pending changes:', error);
      throw error;
    }
  }

  public async saveVersion(content: string, fileName: string): Promise<void> {
    try {
      const timestamp = Date.now();
      const versionFileName = `${fileName}.${timestamp}`;
      const versionPath = join(this.versionsDir, versionFileName);

      await fs.writeFile(versionPath, content, 'utf-8');
      await cleanupVersions(this.versionsDir);
    } catch (error) {
      logger.error('Error saving version:', error);
    }
  }
}

export const autoSave = AutoSave.getInstance();
