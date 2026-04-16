import { AnalysisType } from '@/types/analysis';

declare global {
  interface Window {
    electron: {
      fileSystem: {
        readFile: (path: string) => Promise<string>;
        writeFile: (path: string, content: string) => Promise<void>;
        saveProject: (data: any) => Promise<void>;
      };
      analysis: {
        analyzeText: (data: { projectId: number; type: AnalysisType }) => Promise<any>;
      };
      database: {
        query: (sql: string, params: any[]) => Promise<any>;
        run: (sql: string, params: any[]) => Promise<any>;
      };
      system: {
        metrics: () => Promise<any>;
        health: () => Promise<boolean>;
      };
      updates: {
        check: () => Promise<void>;
        download: () => Promise<void>;
        install: () => Promise<void>;
      };
    };
  }
}

export const ipc = {
  // File System Operations
  readFile: async (path: string): Promise<string> => {
    return window.electron.fileSystem.readFile(path);
  },

  writeFile: async (path: string, content: string): Promise<void> => {
    return window.electron.fileSystem.writeFile(path, content);
  },

  saveProject: async (data: any): Promise<void> => {
    return window.electron.fileSystem.saveProject(data);
  },

  // Analysis Operations
  analyzeText: async (projectId: number, type: AnalysisType): Promise<any> => {
    return window.electron.analysis.analyzeText({ projectId, type });
  },

  // Database Operations
  query: async <T = any>(sql: string, params: any[] = []): Promise<T[]> => {
    return window.electron.database.query(sql, params);
  },

  run: async (sql: string, params: any[] = []): Promise<any> => {
    return window.electron.database.run(sql, params);
  },

  // System Operations
  getMetrics: async (): Promise<any> => {
    return window.electron.system.metrics();
  },

  checkHealth: async (): Promise<boolean> => {
    return window.electron.system.health();
  },

  // Update Operations
  checkForUpdates: async (): Promise<void> => {
    return window.electron.updates.check();
  },

  downloadUpdate: async (): Promise<void> => {
    return window.electron.updates.download();
  },

  installUpdate: async (): Promise<void> => {
    return window.electron.updates.install();
  },
}; 