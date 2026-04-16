export interface ElectronAPI {
  fileSystem: {
    readFile: (path: string) => Promise<string>;
    writeFile: (path: string, content: string) => Promise<boolean>;
    saveProject: (data: any) => Promise<void>;
  };
  analysis: {
    analyzeText: (text: string) => Promise<any>;
    analyzeCharacters: (text: string) => Promise<any>;
  };
  database: {
    query: (sql: string, params: any[]) => Promise<any>;
  };
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
} 