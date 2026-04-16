import type { ProjectData } from '@/services/types/project';
import { fileSystem } from '@/services/fileSystem';

interface AutoSaveConfig {
  interval: number; // milliseconds
  maxAttempts: number;
  retryDelay: number; // milliseconds
}

class AutoSaveService {
  private timer: NodeJS.Timeout | null = null;
  private lastSaveAttempt: number = 0;
  private saveAttempts: number = 0;
  private currentProject: ProjectData | null = null;

  private config: AutoSaveConfig = {
    interval: 30000, // 30 seconds
    maxAttempts: 3,
    retryDelay: 5000, // 5 seconds
  };

  constructor(config?: Partial<AutoSaveConfig>) {
    this.config = { ...this.config, ...config };
  }

  public startAutoSave(project: ProjectData) {
    this.currentProject = project;
    this.stopAutoSave();

    this.timer = setInterval(() => {
      this.performAutoSave();
    }, this.config.interval);
  }

  public stopAutoSave() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.currentProject = null;
    this.saveAttempts = 0;
  }

  public async forceSave(project: ProjectData) {
    this.currentProject = project;
    await this.performAutoSave();
  }

  private async performAutoSave() {
    if (!this.currentProject) {return;}

    try {
      const now = Date.now();
      if (now - this.lastSaveAttempt < this.config.retryDelay) {
        return;
      }

      this.lastSaveAttempt = now;
      const result = await fileSystem.saveProject({
        ...this.currentProject,
        lastModified: new Date().toISOString(),
      });

      if (result.success) {
        this.saveAttempts = 0;
      } else {
        this.handleSaveError(new Error(result.error));
      }
    } catch (error) {
      this.handleSaveError(error);
    }
  }

  private handleSaveError(error: unknown) {
    console.error('Auto-save failed:', error);
    this.saveAttempts++;

    if (this.saveAttempts >= this.config.maxAttempts) {
      this.stopAutoSave();
      // Notify the user that auto-save has been disabled
      window.dispatchEvent(
        new CustomEvent('autosave-disabled', {
          detail: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        })
      );
    }
  }
}

export const autoSave = new AutoSaveService();
