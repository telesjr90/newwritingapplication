import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'electron',
  {
    fileSystem: {
      readFile: (path: string) => 
        ipcRenderer.invoke('file:read', path),
      writeFile: (path: string, content: string) => 
        ipcRenderer.invoke('file:write', path, content),
      listVersions: (path: string) => 
        ipcRenderer.invoke('file:versions', path)
    },
    database: {
      query: (sql: string, params: any[]) => 
        ipcRenderer.invoke('db:query', sql, params)
    },
    project: {
      save: (data: any) => 
        ipcRenderer.invoke('project:save', data)
    },
    analysis: {
      analyzeText: (text: string) => 
        ipcRenderer.invoke('analysis:text', text),
      analyzeCharacters: (text: string) => 
        ipcRenderer.invoke('analysis:characters', text)
    }
  }
);

// TypeScript interface for the exposed electron API
declare global {
  interface Window {
    electron: {
      fileSystem: {
        readFile: (path: string) => Promise<string>;
        writeFile: (path: string, content: string) => Promise<void>;
        listVersions: (path: string) => Promise<string[]>;
      };
      database: {
        query: (sql: string, params: any[]) => Promise<any>;
      };
      project: {
        save: (data: any) => Promise<number>;
      };
      analysis: {
        analyzeText: (text: string) => Promise<any>;
        analyzeCharacters: (text: string) => Promise<any>;
      };
    };
  }
} 