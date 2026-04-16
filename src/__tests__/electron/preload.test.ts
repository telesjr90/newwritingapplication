import { contextBridge, ipcRenderer } from 'electron';

// Mock electron modules
jest.mock('electron', () => ({
  contextBridge: {
    exposeInMainWorld: jest.fn(),
  },
  ipcRenderer: {
    invoke: jest.fn(),
  },
}));

describe('Preload Script', () => {
  let electronAPI: any;

  beforeEach(() => {
    jest.clearAllMocks();

    // Capture the exposed API
    (contextBridge.exposeInMainWorld as jest.Mock).mockImplementation((key, api) => {
      electronAPI = api;
    });

    // Import the preload script
    jest.isolateModules(() => {
      require('../../electron/preload');
    });
  });

  it('should expose electron API to window', () => {
    expect(contextBridge.exposeInMainWorld).toHaveBeenCalledWith(
      'electron',
      expect.any(Object)
    );
  });

  describe('File Operations', () => {
    it('should handle openFile', async () => {
      const mockFilePaths = ['/path/to/file'];
      (ipcRenderer.invoke as jest.Mock).mockResolvedValue(mockFilePaths);

      const result = await electronAPI.openFile();
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('dialog:openFile');
      expect(result).toEqual(mockFilePaths);
    });

    it('should handle saveFile', async () => {
      const mockFilePath = '/path/to/save/file';
      const content = 'test content';
      (ipcRenderer.invoke as jest.Mock).mockResolvedValue(mockFilePath);

      const result = await electronAPI.saveFile(content);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('dialog:saveFile', content);
      expect(result).toBe(mockFilePath);
    });
  });

  describe('App Paths', () => {
    it('should handle getPath', async () => {
      const mockPath = '/user/home';
      const pathName = 'home';
      (ipcRenderer.invoke as jest.Mock).mockResolvedValue(mockPath);

      const result = await electronAPI.getPath(pathName);
      expect(ipcRenderer.invoke).toHaveBeenCalledWith('app:getPath', pathName);
      expect(result).toBe(mockPath);
    });
  });

  describe('Type Safety', () => {
    it('should expose all required methods', () => {
      expect(electronAPI).toEqual({
        openFile: expect.any(Function),
        saveFile: expect.any(Function),
        getPath: expect.any(Function),
      });
    });
  });
});
