import { ipcRenderer } from 'electron';
import { ProjectData } from '@/services/types/project';

export interface SaveResult {
  success: boolean;
  error?: string;
}

class FileSystemService {
  async saveProject(data: ProjectData): Promise<SaveResult> {
    try {
      const result = await ipcRenderer.invoke('save-project', data);
      return { success: true };
    } catch (error) {
      console.error('Failed to save project:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async loadProject(projectId: string): Promise<ProjectData> {
    try {
      return await ipcRenderer.invoke('load-project', projectId);
    } catch (error) {
      console.error('Failed to load project:', error);
      throw error;
    }
  }

  async listProjects(): Promise<ProjectData[]> {
    try {
      return await ipcRenderer.invoke('list-projects');
    } catch (error) {
      console.error('Failed to list projects:', error);
      throw error;
    }
  }

  async exportProject(
    projectId: string,
    format: 'pdf' | 'docx'
  ): Promise<string> {
    try {
      return await ipcRenderer.invoke('export-project', { projectId, format });
    } catch (error) {
      console.error('Failed to export project:', error);
      throw error;
    }
  }

  async importProject(filePath: string): Promise<ProjectData> {
    try {
      return await ipcRenderer.invoke('import-project', filePath);
    } catch (error) {
      console.error('Failed to import project:', error);
      throw error;
    }
  }

  async deleteProject(projectId: string): Promise<boolean> {
    try {
      await ipcRenderer.invoke('delete-project', projectId);
      return true;
    } catch (error) {
      console.error('Failed to delete project:', error);
      return false;
    }
  }
}

export const fileSystem = new FileSystemService();
