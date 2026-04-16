import { promises as fs } from 'fs';
import { join } from 'path';
import { app } from 'electron';
import { createHash } from 'crypto';

export interface FileSystemOptions {
  basePath?: string;
  backupInterval?: number; // milliseconds
  maxBackups?: number;
}

export interface FileMetadata {
  id: string;
  path: string;
  name: string;
  createdAt: Date;
  modifiedAt: Date;
  size: number;
  hash: string;
}

export interface BackupMetadata extends FileMetadata {
  originalId: string;
  backupNumber: number;
}

export class FileSystemService {
  private basePath: string;
  private backupPath: string;
  private backupInterval: number;
  private maxBackups: number;
  private backupTimer?: NodeJS.Timeout;

  constructor(options: FileSystemOptions = {}) {
    this.basePath = options.basePath || join(app.getPath('userData'), 'projects');
    this.backupPath = join(app.getPath('userData'), 'backups');
    this.backupInterval = options.backupInterval || 5 * 60 * 1000; // 5 minutes
    this.maxBackups = options.maxBackups || 10;
  }

  async initialize(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
    await fs.mkdir(this.backupPath, { recursive: true });
    this.startAutoBackup();
  }

  async cleanup(): Promise<void> {
    if (this.backupTimer) {
      clearInterval(this.backupTimer);
    }
  }

  private startAutoBackup(): void {
    this.backupTimer = setInterval(async () => {
      try {
        await this.backupAll();
      } catch (error) {
        console.error('Auto-backup failed:', error);
      }
    }, this.backupInterval);
  }

  async readFile(path: string): Promise<string> {
    const fullPath = this.getFullPath(path);
    return fs.readFile(fullPath, 'utf-8');
  }

  async writeFile(path: string, content: string): Promise<void> {
    const fullPath = this.getFullPath(path);
    const tempPath = `${fullPath}.tmp`;
    const hash = this.calculateHash(content);

    // Write to temporary file first
    await fs.writeFile(tempPath, content, 'utf-8');

    // Verify the write was successful
    const writtenContent = await fs.readFile(tempPath, 'utf-8');
    const writtenHash = this.calculateHash(writtenContent);

    if (hash !== writtenHash) {
      await fs.unlink(tempPath);
      throw new Error('File write verification failed');
    }

    // Atomically rename temp file to target file
    await fs.rename(tempPath, fullPath);

    // Update metadata
    await this.updateMetadata(path, hash);
  }

  async deleteFile(path: string): Promise<void> {
    const fullPath = this.getFullPath(path);
    await fs.unlink(fullPath);
  }

  async listFiles(): Promise<FileMetadata[]> {
    const files = await fs.readdir(this.basePath);
    const metadata: FileMetadata[] = [];

    for (const file of files) {
      if (file.endsWith('.meta')) {continue;}
      const stats = await fs.stat(join(this.basePath, file));
      const metaPath = join(this.basePath, `${file}.meta`);
      
      try {
        const meta = JSON.parse(await fs.readFile(metaPath, 'utf-8'));
        metadata.push({
          ...meta,
          createdAt: new Date(meta.createdAt),
          modifiedAt: new Date(meta.modifiedAt),
          size: stats.size
        });
      } catch (error) {
        console.error(`Failed to read metadata for ${file}:`, error);
      }
    }

    return metadata;
  }

  async backup(path: string): Promise<BackupMetadata> {
    const fullPath = this.getFullPath(path);
    const metadata = await this.getMetadata(path);
    const backupNumber = await this.getNextBackupNumber(path);
    const backupPath = this.getBackupPath(path, backupNumber);

    await fs.copyFile(fullPath, backupPath);

    const backupMetadata: BackupMetadata = {
      ...metadata,
      originalId: metadata.id,
      backupNumber,
      id: `${metadata.id}_backup_${backupNumber}`,
      path: backupPath,
      createdAt: new Date()
    };

    await this.writeMetadata(backupPath, backupMetadata);
    await this.cleanupOldBackups(path);

    return backupMetadata;
  }

  async backupAll(): Promise<BackupMetadata[]> {
    const files = await this.listFiles();
    const backups: BackupMetadata[] = [];

    for (const file of files) {
      try {
        const backup = await this.backup(file.path);
        backups.push(backup);
      } catch (error) {
        console.error(`Failed to backup ${file.path}:`, error);
      }
    }

    return backups;
  }

  async restore(path: string, backupNumber: number): Promise<void> {
    const backupPath = this.getBackupPath(path, backupNumber);
    const fullPath = this.getFullPath(path);

    await fs.copyFile(backupPath, fullPath);
  }

  private getFullPath(path: string): string {
    return join(this.basePath, path);
  }

  private getBackupPath(path: string, backupNumber: number): string {
    return join(this.backupPath, `${path}.${backupNumber}`);
  }

  private async getNextBackupNumber(path: string): Promise<number> {
    const backups = await fs.readdir(this.backupPath);
    const numbers = backups
      .filter(b => b.startsWith(path))
      .map(b => parseInt(b.split('.').pop() || '0', 10));

    return Math.max(0, ...numbers) + 1;
  }

  private async cleanupOldBackups(path: string): Promise<void> {
    const backups = await fs.readdir(this.backupPath);
    const pathBackups = backups
      .filter(b => b.startsWith(path))
      .sort((a, b) => {
        const numA = parseInt(a.split('.').pop() || '0', 10);
        const numB = parseInt(b.split('.').pop() || '0', 10);
        return numB - numA;
      });

    // Keep only the most recent backups
    const toDelete = pathBackups.slice(this.maxBackups);
    for (const backup of toDelete) {
      await fs.unlink(join(this.backupPath, backup));
    }
  }

  private calculateHash(content: string): string {
    return createHash('sha256').update(content).digest('hex');
  }

  private async getMetadata(path: string): Promise<FileMetadata> {
    const fullPath = this.getFullPath(path);
    const metaPath = `${fullPath}.meta`;
    const stats = await fs.stat(fullPath);

    try {
      return JSON.parse(await fs.readFile(metaPath, 'utf-8'));
    } catch (error) {
      // Create new metadata if it doesn't exist
      const metadata: FileMetadata = {
        id: this.generateId(),
        path,
        name: path.split('/').pop() || path,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        size: stats.size,
        hash: await this.calculateFileHash(fullPath)
      };

      await this.writeMetadata(path, metadata);
      return metadata;
    }
  }

  private async calculateFileHash(path: string): Promise<string> {
    const content = await fs.readFile(path, 'utf-8');
    return this.calculateHash(content);
  }

  private async updateMetadata(path: string, hash: string): Promise<void> {
    const metadata = await this.getMetadata(path);
    metadata.modifiedAt = new Date();
    metadata.hash = hash;
    await this.writeMetadata(path, metadata);
  }

  private async writeMetadata(path: string, metadata: FileMetadata | BackupMetadata): Promise<void> {
    const metaPath = `${this.getFullPath(path)}.meta`;
    await fs.writeFile(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
} 