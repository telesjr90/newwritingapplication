import { promises as fs } from 'fs';
import { join } from 'path';
import { FileSystem, ProjectFile } from '../../electron/fileSystem';
import { Logger } from '../../logging/logger';

// Mock electron's app
jest.mock('electron', () => ({
  app: {
    getPath: jest.fn(() => '/mock/path'),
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

// Mock fs.promises
jest.mock('fs', () => ({
  promises: {
    mkdir: jest.fn(),
    writeFile: jest.fn(),
    readFile: jest.fn(),
    readdir: jest.fn(),
    rm: jest.fn(),
  },
}));

describe('FileSystem', () => {
  const mockProject: ProjectFile = {
    id: 1,
    name: 'Test Project',
    content: 'Test content',
    lastModified: new Date('2024-01-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialize', () => {
    it('should initialize file system successfully', async () => {
      await FileSystem.initialize();

      expect(fs.mkdir).toHaveBeenCalledWith(
        join('/mock/path', 'projects'),
        { recursive: true }
      );
      expect(Logger.info).toHaveBeenCalledWith(
        'File system initialized',
        expect.any(Object)
      );
    });

    it('should handle initialization errors', async () => {
      const error = new Error('Initialization failed');
      (fs.mkdir as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.initialize()).rejects.toThrow('File system initialization failed');
      expect(Logger.error).toHaveBeenCalledWith('Failed to initialize file system', { error });
    });
  });

  describe('saveProject', () => {
    beforeEach(async () => {
      await FileSystem.initialize();
    });

    it('should save project successfully', async () => {
      await FileSystem.saveProject(mockProject);

      expect(fs.mkdir).toHaveBeenCalledWith(
        join('/mock/path', 'projects', '1'),
        { recursive: true }
      );
      expect(fs.writeFile).toHaveBeenCalledWith(
        join('/mock/path', 'projects', '1', 'metadata.json'),
        expect.any(String),
        'utf-8'
      );
      expect(fs.writeFile).toHaveBeenCalledWith(
        join('/mock/path', 'projects', '1', 'content.md'),
        mockProject.content,
        'utf-8'
      );
      expect(Logger.info).toHaveBeenCalledWith(
        'Project saved successfully',
        { projectId: mockProject.id }
      );
    });

    it('should handle save errors', async () => {
      const error = new Error('Save failed');
      (fs.writeFile as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.saveProject(mockProject)).rejects.toThrow('Failed to save project 1');
      expect(Logger.error).toHaveBeenCalledWith('Failed to save project', { error, projectId: 1 });
    });
  });

  describe('loadProject', () => {
    beforeEach(async () => {
      await FileSystem.initialize();
      (fs.readFile as jest.Mock).mockImplementation((path: string) => {
        if (path.endsWith('metadata.json')) {
          return JSON.stringify({
            id: mockProject.id,
            name: mockProject.name,
            lastModified: mockProject.lastModified.toISOString(),
          });
        }
        return mockProject.content;
      });
    });

    it('should load project successfully', async () => {
      const project = await FileSystem.loadProject(1);

      expect(project).toEqual(mockProject);
      expect(Logger.info).toHaveBeenCalledWith(
        'Project loaded successfully',
        { projectId: 1 }
      );
    });

    it('should handle load errors', async () => {
      const error = new Error('Load failed');
      (fs.readFile as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.loadProject(1)).rejects.toThrow('Failed to load project 1');
      expect(Logger.error).toHaveBeenCalledWith('Failed to load project', { error, projectId: 1 });
    });
  });

  describe('deleteProject', () => {
    beforeEach(async () => {
      await FileSystem.initialize();
    });

    it('should delete project successfully', async () => {
      await FileSystem.deleteProject(1);

      expect(fs.rm).toHaveBeenCalledWith(
        join('/mock/path', 'projects', '1'),
        { recursive: true, force: true }
      );
      expect(Logger.info).toHaveBeenCalledWith(
        'Project deleted successfully',
        { projectId: 1 }
      );
    });

    it('should handle delete errors', async () => {
      const error = new Error('Delete failed');
      (fs.rm as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.deleteProject(1)).rejects.toThrow('Failed to delete project 1');
      expect(Logger.error).toHaveBeenCalledWith('Failed to delete project', { error, projectId: 1 });
    });
  });

  describe('listProjects', () => {
    beforeEach(async () => {
      await FileSystem.initialize();
      (fs.readdir as jest.Mock).mockResolvedValue(['1', '2', 'invalid']);
    });

    it('should list projects successfully', async () => {
      const projects = await FileSystem.listProjects();

      expect(projects).toHaveLength(2);
      expect(projects[0]).toEqual(mockProject);
      expect(Logger.info).toHaveBeenCalledWith(
        'Projects listed successfully',
        { count: 2 }
      );
    });

    it('should handle list errors', async () => {
      const error = new Error('List failed');
      (fs.readdir as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.listProjects()).rejects.toThrow('Failed to list projects');
      expect(Logger.error).toHaveBeenCalledWith('Failed to list projects', { error });
    });

    it('should skip invalid project directories', async () => {
      const loadError = new Error('Load failed');
      (fs.readFile as jest.Mock)
        .mockImplementationOnce(() => JSON.stringify({
          id: 1,
          name: mockProject.name,
          lastModified: mockProject.lastModified.toISOString(),
        }))
        .mockImplementationOnce(() => mockProject.content)
        .mockRejectedValueOnce(loadError);

      const projects = await FileSystem.listProjects();

      expect(projects).toHaveLength(1);
      expect(Logger.warn).toHaveBeenCalledWith(
        'Failed to load project during listing',
        expect.any(Object)
      );
    });
  });

  describe('exportProject', () => {
    beforeEach(async () => {
      await FileSystem.initialize();
    });

    it('should export project successfully', async () => {
      const exportPath = '/export/path/project.md';
      await FileSystem.exportProject(1, exportPath);

      expect(fs.mkdir).toHaveBeenCalledWith(
        '/export/path',
        { recursive: true }
      );
      expect(fs.writeFile).toHaveBeenCalledWith(
        exportPath,
        expect.stringContaining('---'),
        'utf-8'
      );
      expect(Logger.info).toHaveBeenCalledWith(
        'Project exported successfully',
        { projectId: 1, exportPath }
      );
    });

    it('should handle export errors', async () => {
      const error = new Error('Export failed');
      (fs.writeFile as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.exportProject(1, '/export/path')).rejects.toThrow('Failed to export project 1');
      expect(Logger.error).toHaveBeenCalledWith('Failed to export project', { error, projectId: 1 });
    });
  });

  describe('importProject', () => {
    const validImportContent = `---
id: 1
name: Test Project
lastModified: 2024-01-01T00:00:00.000Z
---

Test content`;

    beforeEach(async () => {
      await FileSystem.initialize();
      (fs.readFile as jest.Mock).mockResolvedValue(validImportContent);
    });

    it('should import project successfully', async () => {
      const importPath = '/import/path/project.md';
      const project = await FileSystem.importProject(importPath);

      expect(project).toEqual(mockProject);
      expect(Logger.info).toHaveBeenCalledWith(
        'Project imported successfully',
        { projectId: 1 }
      );
    });

    it('should handle invalid import format', async () => {
      (fs.readFile as jest.Mock).mockResolvedValue('Invalid content');

      await expect(FileSystem.importProject('/import/path')).rejects.toThrow('Invalid project file format');
    });

    it('should handle import errors', async () => {
      const error = new Error('Import failed');
      (fs.readFile as jest.Mock).mockRejectedValueOnce(error);

      await expect(FileSystem.importProject('/import/path')).rejects.toThrow('Failed to import project from /import/path');
      expect(Logger.error).toHaveBeenCalledWith('Failed to import project', { error, importPath: '/import/path' });
    });
  });
});
