import { app } from 'electron';
import * as fs from 'fs/promises';
import * as path from 'path';

export function setupFileSystem() {
  const projectsDir = path.join(app.getPath('userData'), 'projects');

  async function ensureProjectsDir() {
    try {
      await fs.access(projectsDir);
    } catch {
      await fs.mkdir(projectsDir, { recursive: true });
    }
  }

  return {
    async saveProject(data: any) {
      await ensureProjectsDir();
      const projectPath = path.join(projectsDir, `${data.id}.json`);
      await fs.writeFile(projectPath, JSON.stringify(data, null, 2));
      return { success: true };
    },

    async loadProject(projectId: string) {
      await ensureProjectsDir();
      const projectPath = path.join(projectsDir, `${projectId}.json`);
      const data = await fs.readFile(projectPath, 'utf-8');
      return JSON.parse(data);
    },

    async listProjects() {
      await ensureProjectsDir();
      const files = await fs.readdir(projectsDir);
      const projects = await Promise.all(
        files
          .filter(f => f.endsWith('.json'))
          .map(async f => {
            const data = await fs.readFile(path.join(projectsDir, f), 'utf-8');
            return JSON.parse(data);
          })
      );
      return projects;
    },
  };
}
