import { contextBridge, ipcRenderer } from 'electron';

type ElectronPath = 'home' | 'appData' | 'userData' | 'sessionData' | 'temp' | 'exe' | 'module' |
  'desktop' | 'documents' | 'downloads' | 'music' | 'pictures' | 'videos' | 'recent' | 'logs' | 'crashDumps';

interface ElectronAPI {
  openFile: () => Promise<string[]>;
  saveFile: (content: string) => Promise<string | undefined>;
  getPath: (name: ElectronPath) => Promise<string>;
}

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
const api: ElectronAPI = {
  // File operations
  openFile: async () => {
    return ipcRenderer.invoke('dialog:openFile');
  },
  saveFile: async (content: string) => {
    return ipcRenderer.invoke('dialog:saveFile', content);
  },
  // App paths
  getPath: async (name: ElectronPath) => {
    return ipcRenderer.invoke('app:getPath', name);
  },
};

contextBridge.exposeInMainWorld('electron', api);

// TypeScript declarations
declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
