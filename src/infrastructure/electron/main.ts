import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import { join } from 'path';
import { Logger } from '../logging/logger';

type ElectronPath = 'home' | 'appData' | 'userData' | 'sessionData' | 'temp' | 'exe' | 'module' |
  'desktop' | 'documents' | 'downloads' | 'music' | 'pictures' | 'videos' | 'recent' | 'logs' | 'crashDumps';

class MainProcess {
  private mainWindow: BrowserWindow | null = null;
  private isDevelopment = process.env.NODE_ENV !== 'production';

  constructor() {
    this.setupAppEvents();
    this.setupIPC();
    Logger.info('Main process initialized');
  }

  private setupAppEvents(): void {
    app.on('ready', this.createWindow);
    app.on('window-all-closed', this.handleWindowsClosed);
    app.on('activate', this.handleActivate);
    app.on('web-contents-created', this.handleWebContentsCreated);
  }

  private createWindow = (): void => {
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: true,
        preload: join(__dirname, 'preload.js'),
      },
    });

    const url = this.isDevelopment
      ? 'http://localhost:5173'
      : `file://${join(__dirname, '../dist/index.html')}`;

    this.mainWindow.loadURL(url);

    if (this.isDevelopment) {
      this.mainWindow.webContents.openDevTools();
    }

    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });

    Logger.info('Main window created');
  };

  private handleWindowsClosed = (): void => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  };

  private handleActivate = (): void => {
    if (this.mainWindow === null) {
      this.createWindow();
    }
  };

  private handleWebContentsCreated = (_event: Electron.Event, contents: Electron.WebContents): void => {
    contents.on('will-navigate', (event, navigationUrl) => {
      const parsedUrl = new URL(navigationUrl);
      if (this.isDevelopment && parsedUrl.origin === 'http://localhost:5173') {
        return;
      }
      Logger.warn('Blocked navigation to external URL', { url: navigationUrl });
      event.preventDefault();
    });
  };

  private setupIPC(): void {
    ipcMain.handle('dialog:openFile', async () => {
      try {
        const result = await dialog.showOpenDialog(this.mainWindow!, {
          properties: ['openFile'],
          filters: [
            { name: 'Text Files', extensions: ['txt', 'md'] },
            { name: 'All Files', extensions: ['*'] },
          ],
        });
        return result.filePaths;
      } catch (error) {
        Logger.error('Error opening file dialog', { error });
        throw error;
      }
    });

    ipcMain.handle('dialog:saveFile', async (_event, content: string) => {
      try {
        const result = await dialog.showSaveDialog(this.mainWindow!, {
          filters: [
            { name: 'Text Files', extensions: ['txt', 'md'] },
            { name: 'All Files', extensions: ['*'] },
          ],
        });

        if (!result.canceled && result.filePath) {
          // Handle file saving logic
          return result.filePath;
        }
      } catch (error) {
        Logger.error('Error saving file', { error });
        throw error;
      }
    });

    ipcMain.handle('app:getPath', (_event, name: ElectronPath) => {
      return app.getPath(name);
    });
  }
}

// Initialize the main process
new MainProcess();

// Handle any uncaught exceptions
process.on('uncaughtException', (error) => {
  Logger.error('Uncaught exception in main process', { error });
  app.quit();
});
