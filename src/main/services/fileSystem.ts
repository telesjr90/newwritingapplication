import { app } from 'electron';
import { join } from 'path';
import { promises as fs } from 'fs';
import { createGzip, createGunzip } from 'zlib';
import { pipeline } from 'stream/promises';

export class FileSystemService {
  private projectsPath: string;
  private backupsPath: string;

  constructor() {
    this.projectsPath = join(app.getPath('userData'), 'projects');
    this.backupsPath = join(app.getPath('userData'), 'backups');
    this.initializePaths();
  }

  private async initializePaths(): Promise<void> {
    try {
      await fs.mkdir(this.projectsPath, { recursive: true });
      await fs.mkdir(this.backupsPath, { recursive: true });
    } catch (error) {
      console.error('Failed to initialize paths:', error);
      throw error;
    }
  }

  private getProjectPath(projectId: number): string {
    return join(this.projectsPath, String(projectId));
  }

  private getBackupPath(projectId: number): string {
    return join(this.backupsPath, String(projectId));
  }

  async writeFile(
    projectId: number,
    fileName: string,
    content: string,
    compressed = false
  ): Promise<void> {
    try {
      const projectPath = this.getProjectPath(projectId);
      await fs.mkdir(projectPath, { recursive: true });

      const filePath = join(projectPath, fileName);

      if (compressed) {
        const gzip = createGzip();
        const writeStream = fs.createWriteStream(filePath);
        await pipeline(Buffer.from(content), gzip, writeStream);
      } else {
        await fs.writeFile(filePath, content, 'utf8');
      }
    } catch (error) {
      console.error('Failed to write file:', error);
      throw error;
    }
  }

  async readFile(
    projectId: number,
    fileName: string,
    compressed = false
  ): Promise<string> {
    try {
      const filePath = join(this.getProjectPath(projectId), fileName);
      
      if (compressed) {
        const content = await fs.readFile(filePath);
        const gunzip = createGunzip();
        const chunks: Buffer[] = [];

        await pipeline(content, gunzip, async function*(source) {
          for await (const chunk of source) {
            chunks.push(Buffer.from(chunk));
          }
        });

        return Buffer.concat(chunks).toString('utf8');
      } else {
        return await fs.readFile(filePath, 'utf8');
      }
    } catch (error) {
      console.error('Failed to read file:', error);
      throw error;
    }
  }

  async deleteFile(projectId: number, fileName: string): Promise<void> {
    try {
      const filePath = join(this.getProjectPath(projectId), fileName);
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Failed to delete file:', error);
      throw error;
    }
  }

  async listFiles(projectId: number): Promise<string[]> {
    try {
      const projectPath = this.getProjectPath(projectId);
      return await fs.readdir(projectPath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      console.error('Failed to list files:', error);
      throw error;
    }
  }

  async deleteProject(projectId: number): Promise<void> {
    try {
      const projectPath = this.getProjectPath(projectId);
      await fs.rm(projectPath, { recursive: true, force: true });

      const backupPath = this.getBackupPath(projectId);
      await fs.rm(backupPath, { recursive: true, force: true });
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  }

  async createBackup(projectId: number, fileName: string): Promise<void> {
    try {
      const backupPath = this.getBackupPath(projectId);
      await fs.mkdir(backupPath, { recursive: true });

      const sourcePath = join(this.getProjectPath(projectId), 'latest.txt');
      const destPath = join(backupPath, fileName);

      const content = await fs.readFile(sourcePath, 'utf8');
      const gzip = createGzip();
      const writeStream = fs.createWriteStream(destPath);

      await pipeline(Buffer.from(content), gzip, writeStream);
    } catch (error) {
      console.error('Failed to create backup:', error);
      throw error;
    }
  }

  async restoreBackup(
    projectId: number,
    backupFileName: string
  ): Promise<string> {
    try {
      const backupPath = join(this.getBackupPath(projectId), backupFileName);
      const content = await fs.readFile(backupPath);
      const gunzip = createGunzip();
      const chunks: Buffer[] = [];

      await pipeline(content, gunzip, async function*(source) {
        for await (const chunk of source) {
          chunks.push(Buffer.from(chunk));
        }
      });

      return Buffer.concat(chunks).toString('utf8');
    } catch (error) {
      console.error('Failed to restore backup:', error);
      throw error;
    }
  }

  async listBackups(projectId: number): Promise<string[]> {
    try {
      const backupPath = this.getBackupPath(projectId);
      return await fs.readdir(backupPath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      console.error('Failed to list backups:', error);
      throw error;
    }
  }

  async deleteBackup(projectId: number, fileName: string): Promise<void> {
    try {
      const backupPath = join(this.getBackupPath(projectId), fileName);
      await fs.unlink(backupPath);
    } catch (error) {
      console.error('Failed to delete backup:', error);
      throw error;
    }
  }
} 