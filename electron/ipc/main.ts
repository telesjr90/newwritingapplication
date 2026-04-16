import { ipcMain } from 'electron';
import { cpus } from 'os';
import { join } from 'path';
import { Worker } from 'worker_threads';
import { getDatabase } from '../../src/db/connection';
import { diagnostics } from '../../src/utils/diagnostics';
import { createLogger } from '../../src/utils/logger';
import { FileSystem } from '../fileSystem';
import { updateManager } from '../updater';

const logger = createLogger('ipc:main');
const fileSystem = new FileSystem();

interface WorkerTask {
  id: string;
  type: string;
  data: any;
}

class WorkerPool {
  private workers: Worker[] = [];
  private taskQueue: WorkerTask[] = [];
  private busyWorkers: Set<Worker> = new Set();
  private maxWorkers: number;

  constructor(maxWorkers = Math.max(1, cpus().length - 1)) {
    this.maxWorkers = maxWorkers;
  }

  private createWorker(): Worker {
    const worker = new Worker(join(__dirname, '../workers/analysisWorker.js'));

    worker.on('message', (result) => {
      this.handleWorkerMessage(worker, result);
    });

    worker.on('error', (error) => {
      console.error('Worker error:', error);
      this.handleWorkerError(worker);
    });

    worker.on('exit', (code) => {
      if (code !== 0) {
        console.error(`Worker stopped with exit code ${code}`);
      }
      this.handleWorkerExit(worker);
    });

    return worker;
  }

  private handleWorkerMessage(worker: Worker, result: any) {
    this.busyWorkers.delete(worker);
    this.processNextTask();
  }

  private handleWorkerError(worker: Worker) {
    this.busyWorkers.delete(worker);
    const index = this.workers.indexOf(worker);
    if (index > -1) {
      this.workers.splice(index, 1);
    }
    this.processNextTask();
  }

  private handleWorkerExit(worker: Worker) {
    this.busyWorkers.delete(worker);
    const index = this.workers.indexOf(worker);
    if (index > -1) {
      this.workers.splice(index, 1);
    }
    this.processNextTask();
  }

  private async processNextTask() {
    if (this.taskQueue.length === 0) return;

    const availableWorker = this.workers.find(w => !this.busyWorkers.has(w));
    if (!availableWorker) {
      if (this.workers.length < this.maxWorkers) {
        const newWorker = this.createWorker();
        this.workers.push(newWorker);
        this.assignTaskToWorker(newWorker);
      }
      return;
    }

    this.assignTaskToWorker(availableWorker);
  }

  private assignTaskToWorker(worker: Worker) {
    const task = this.taskQueue.shift();
    if (!task) return;

    this.busyWorkers.add(worker);
    worker.postMessage(task);
  }

  public async addTask(task: WorkerTask): Promise<void> {
    this.taskQueue.push(task);
    this.processNextTask();
  }

  public shutdown(): void {
    this.workers.forEach(worker => worker.terminate());
    this.workers = [];
    this.taskQueue = [];
    this.busyWorkers.clear();
  }
}

// Create worker pool instance
const workerPool = new WorkerPool();

export function setupIPC(): void {
  // File System Operations
  ipcMain.handle('file:read', async (_, path: string) => {
    try {
      return await fileSystem.loadProject(Number(path));
    } catch (error) {
      logger.error('Failed to read file:', error);
      throw error;
    }
  });

  ipcMain.handle('file:write', async (_, path: string, content: string) => {
    try {
      await fileSystem.saveProject(Number(path), content);
    } catch (error) {
      logger.error('Failed to write file:', error);
      throw error;
    }
  });

  ipcMain.handle('file:versions', async (_, projectId: number) => {
    try {
      return await fileSystem.listProjectVersions(projectId);
    } catch (error) {
      logger.error('Failed to list versions:', error);
      throw error;
    }
  });

  // Database Operations
  ipcMain.handle('db:query', async (_, sql: string, params: any[]) => {
    try {
      const db = getDatabase();
      return await db.all(sql, params);
    } catch (error) {
      logger.error('Failed to execute query:', error);
      throw error;
    }
  });

  ipcMain.handle('db:run', async (_, sql: string, params: any[]) => {
    try {
      const db = getDatabase();
      return await db.run(sql, params);
    } catch (error) {
      logger.error('Failed to execute statement:', error);
      throw error;
    }
  });

  // Analysis Operations
  ipcMain.handle('analysis:text', async (_, data: { projectId: number; type: string }) => {
    try {
      // Load project content
      const content = await fileSystem.loadProject(data.projectId);

      // TODO: Implement analysis worker pool
      // For now, return mock data
      return {
        id: Date.now(),
        projectId: data.projectId,
        type: data.type,
        timestamp: new Date().toISOString(),
        data: {
          summary: 'Analysis completed successfully',
          details: {},
          metrics: {},
          suggestions: []
        }
      };
    } catch (error) {
      logger.error('Failed to analyze text:', error);
      throw error;
    }
  });

  // System Operations
  ipcMain.handle('system:metrics', async () => {
    try {
      return await diagnostics.collectMetrics();
    } catch (error) {
      logger.error('Failed to collect metrics:', error);
      throw error;
    }
  });

  ipcMain.handle('system:health', async () => {
    try {
      return await diagnostics.checkHealth();
    } catch (error) {
      logger.error('Failed to check health:', error);
      throw error;
    }
  });

  // Update Operations
  ipcMain.handle('update:check', async () => {
    try {
      await updateManager.checkForUpdates();
    } catch (error) {
      logger.error('Failed to check for updates:', error);
      throw error;
    }
  });

  ipcMain.handle('update:download', async () => {
    try {
      await updateManager.downloadUpdate();
    } catch (error) {
      logger.error('Failed to download update:', error);
      throw error;
    }
  });

  ipcMain.handle('update:install', () => {
    try {
      updateManager.quitAndInstall();
    } catch (error) {
      logger.error('Failed to install update:', error);
      throw error;
    }
  });

  logger.info('IPC handlers initialized');
}

// Export functions for IPC handlers
export async function handleAnalysisRequest(event: Electron.IpcMainEvent, task: WorkerTask) {
  try {
    await workerPool.addTask({
      ...task,
      id: Date.now().toString()
    });
    event.reply('analysis-started', { taskId: task.id });
  } catch (error) {
    event.reply('analysis-error', {
      taskId: task.id,
      error: error.message
    });
  }
}

// Clean up on app quit
app.on('before-quit', () => {
  workerPool.shutdown();
});
