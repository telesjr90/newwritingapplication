import { autoUpdater } from 'electron-updater';
import { app, BrowserWindow } from 'electron';
import { createLogger } from '../src/utils/logger';

const logger = createLogger('updater');

export class UpdateManager {
  private static instance: UpdateManager;
  private mainWindow: BrowserWindow | null = null;

  private constructor() {
    // Configure autoUpdater
    autoUpdater.autoDownload = false;
    autoUpdater.autoInstallOnAppQuit = true;

    // Log update events
    autoUpdater.on('checking-for-update', () => {
      logger.info('Checking for updates...');
    });

    autoUpdater.on('update-available', (info) => {
      logger.info('Update available:', info.version);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update:available', info);
      }
    });

    autoUpdater.on('update-not-available', (info) => {
      logger.info('Update not available:', info.version);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update:not-available');
      }
    });

    autoUpdater.on('error', (err) => {
      logger.error('Update error:', err);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update:error', err.message);
      }
    });

    autoUpdater.on('download-progress', (progressObj) => {
      logger.info('Download progress:', progressObj.percent);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update:progress', progressObj);
      }
    });

    autoUpdater.on('update-downloaded', (info) => {
      logger.info('Update downloaded:', info.version);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update:downloaded', info);
      }
    });
  }

  public static getInstance(): UpdateManager {
    if (!UpdateManager.instance) {
      UpdateManager.instance = new UpdateManager();
    }
    return UpdateManager.instance;
  }

  setMainWindow(window: BrowserWindow): void {
    this.mainWindow = window;
  }

  async checkForUpdates(): Promise<void> {
    if (app.isPackaged) {
      try {
        await autoUpdater.checkForUpdates();
      } catch (error) {
        logger.error('Failed to check for updates:', error);
        throw error;
      }
    } else {
      logger.info('Skipping update check in development mode');
    }
  }

  async downloadUpdate(): Promise<void> {
    try {
      await autoUpdater.downloadUpdate();
    } catch (error) {
      logger.error('Failed to download update:', error);
      throw error;
    }
  }

  quitAndInstall(): void {
    autoUpdater.quitAndInstall();
  }
}

export const updateManager = UpdateManager.getInstance(); 