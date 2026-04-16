import { ipcMain } from 'electron';
import { FileSystemService } from '../services/fileSystem';

export function registerFileSystemHandlers(): void {
  const fileSystem = new FileSystemService();

  ipcMain.handle('file:write', async (_, args) => {
    const { projectId, fileName, content, compressed } = args;
    await fileSystem.writeFile(projectId, fileName, content, compressed);
  });

  ipcMain.handle('file:read', async (_, args) => {
    const { projectId, fileName, compressed } = args;
    return await fileSystem.readFile(projectId, fileName, compressed);
  });

  ipcMain.handle('file:delete', async (_, args) => {
    const { projectId, fileName } = args;
    await fileSystem.deleteFile(projectId, fileName);
  });

  ipcMain.handle('file:list', async (_, args) => {
    const { projectId } = args;
    return await fileSystem.listFiles(projectId);
  });

  ipcMain.handle('file:deleteProject', async (_, args) => {
    const { projectId } = args;
    await fileSystem.deleteProject(projectId);
  });

  ipcMain.handle('backup:create', async (_, args) => {
    const { projectId, fileName } = args;
    await fileSystem.createBackup(projectId, fileName);
  });

  ipcMain.handle('backup:read', async (_, args) => {
    const { projectId, fileName } = args;
    return await fileSystem.restoreBackup(projectId, fileName);
  });

  ipcMain.handle('backup:list', async (_, args) => {
    const { projectId } = args;
    return await fileSystem.listBackups(projectId);
  });

  ipcMain.handle('backup:delete', async (_, args) => {
    const { projectId, fileName } = args;
    await fileSystem.deleteBackup(projectId, fileName);
  });

  ipcMain.handle('backup:createWriteStream', async (_, args) => {
    const { projectId, fileName } = args;
    await fileSystem.createBackup(projectId, fileName);
  });
} 