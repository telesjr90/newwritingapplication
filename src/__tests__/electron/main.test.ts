import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import { join } from 'path';

// Create proper mock types
type MockBrowserWindow = {
  loadURL: jest.Mock;
  webContents: {
    openDevTools: jest.Mock;
  };
  on: jest.Mock;
};

// Mock electron modules
jest.mock('electron', () => ({
  app: {
    on: jest.fn(),
    quit: jest.fn(),
    getPath: jest.fn(),
  },
  BrowserWindow: jest.fn().mockImplementation(() => ({
    loadURL: jest.fn(),
    webContents: {
      openDevTools: jest.fn(),
    },
    on: jest.fn(),
  })),
  ipcMain: {
    handle: jest.fn(),
  },
  dialog: {
    showOpenDialog: jest.fn(),
    showSaveDialog: jest.fn(),
  },
}));

// Mock Logger
jest.mock('../../logging/logger', () => ({
  Logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('MainProcess', () => {
  let mainProcess: any;
  let mockBrowserWindow: MockBrowserWindow;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NODE_ENV = 'development';

    // Reset mocks
    mockBrowserWindow = {
      loadURL: jest.fn(),
      webContents: {
        openDevTools: jest.fn(),
      },
      on: jest.fn(),
    };
    (BrowserWindow as unknown as jest.Mock).mockImplementation(() => mockBrowserWindow);

    // Import the main process module
    jest.isolateModules(() => {
      require('../../electron/main');
    });
  });

  describe('App Events', () => {
    it('should set up app event listeners', () => {
      expect(app.on).toHaveBeenCalledWith('ready', expect.any(Function));
      expect(app.on).toHaveBeenCalledWith('window-all-closed', expect.any(Function));
      expect(app.on).toHaveBeenCalledWith('activate', expect.any(Function));
      expect(app.on).toHaveBeenCalledWith('web-contents-created', expect.any(Function));
    });
  });

  describe('IPC Handlers', () => {
    it('should set up dialog:openFile handler', () => {
      expect(ipcMain.handle).toHaveBeenCalledWith('dialog:openFile', expect.any(Function));
    });

    it('should set up dialog:saveFile handler', () => {
      expect(ipcMain.handle).toHaveBeenCalledWith('dialog:saveFile', expect.any(Function));
    });

    it('should set up app:getPath handler', () => {
      expect(ipcMain.handle).toHaveBeenCalledWith('app:getPath', expect.any(Function));
    });
  });

  describe('Window Creation', () => {
    it('should create window with correct options in development', () => {
      expect(BrowserWindow).toHaveBeenCalledWith({
        width: 1200,
        height: 800,
        webPreferences: {
          nodeIntegration: true,
          contextIsolation: true,
          preload: join(__dirname, '../../electron/preload.js'),
        },
      });
    });

    it('should load correct URL in development', () => {
      expect(mockBrowserWindow.loadURL).toHaveBeenCalledWith('http://localhost:5173');
    });

    it('should open DevTools in development', () => {
      expect(mockBrowserWindow.webContents.openDevTools).toHaveBeenCalled();
    });
  });

  describe('Dialog Operations', () => {
    it('should handle openFile dialog', async () => {
      const mockFilePaths = ['/path/to/file'];
      (dialog.showOpenDialog as jest.Mock).mockResolvedValue({ filePaths: mockFilePaths });

      const openFileHandler = (ipcMain.handle as jest.Mock).mock.calls.find(
        call => call[0] === 'dialog:openFile'
      )[1];

      const result = await openFileHandler();
      expect(result).toEqual(mockFilePaths);
    });

    it('should handle saveFile dialog', async () => {
      const mockFilePath = '/path/to/save/file';
      (dialog.showSaveDialog as jest.Mock).mockResolvedValue({
        filePath: mockFilePath,
        canceled: false,
      });

      const saveFileHandler = (ipcMain.handle as jest.Mock).mock.calls.find(
        call => call[0] === 'dialog:saveFile'
      )[1];

      const result = await saveFileHandler({}, 'content');
      expect(result).toBe(mockFilePath);
    });
  });
});
