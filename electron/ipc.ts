import { ipcMain } from 'electron';
import { handleExport, handleImport } from './fileHandlers';
import { setupFileSystem } from './fileSystem';
import { setupNlpWorker } from './nlpWorker';

export function setupIpcHandlers() {
  const fileSystem = setupFileSystem();
  const nlpWorker = setupNlpWorker();

  // File system handlers
  ipcMain.handle('save-project', async (_, data) => {
    return await fileSystem.saveProject(data);
  });

  ipcMain.handle('load-project', async (_, projectId) => {
    return await fileSystem.loadProject(projectId);
  });

  ipcMain.handle('list-projects', async () => {
    return await fileSystem.listProjects();
  });

  // NLP analysis handlers
  ipcMain.handle('analyze-character', async (_, data) => {
    return await nlpWorker.analyzeCharacter(data);
  });

  ipcMain.handle('analyze-relationships', async (_, data) => {
    return await nlpWorker.analyzeRelationships(data);
  });

  ipcMain.handle('analyze-throughlines', async (_, data) => {
    return await nlpWorker.analyzeThroughlines(data);
  });

  ipcMain.handle('export-project', async (_, { projectId, format }) => {
    return await handleExport(projectId, format);
  });

  ipcMain.handle('import-project', async (_, filePath) => {
    return await handleImport();
  });
}
