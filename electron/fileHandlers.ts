import { Document, Packer, Paragraph, TextRun } from 'docx';
import { app, dialog } from 'electron';
import * as fsSync from 'fs';
import * as fs from 'fs/promises';
import * as path from 'path';
import PDFDocument from 'pdfkit';
import { ProjectData } from '../src/types/project';

export async function handleExport(
  projectId: string,
  format: 'pdf' | 'docx'
): Promise<string> {
  try {
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: `project-${projectId}.${format}`,
      filters: [{ name: format.toUpperCase(), extensions: [format] }],
    });

    if (!filePath) {
      throw new Error('Export cancelled');
    }

    const projectData = await fs.readFile(
      path.join(app.getPath('userData'), 'projects', `${projectId}.json`),
      'utf-8'
    );
    const project = JSON.parse(projectData) as ProjectData;

    if (format === 'docx') {
      await exportToDocx(project, filePath);
    } else {
      await exportToPdf(project, filePath);
    }

    return filePath;
  } catch (error) {
    console.error('Export failed:', error);
    throw error;
  }
}

export async function handleImport(): Promise<ProjectData> {
  try {
    const { filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: 'Project Files', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (!filePaths.length) {
      throw new Error('Import cancelled');
    }

    const fileContent = await fs.readFile(filePaths[0], 'utf-8');
    const projectData = JSON.parse(fileContent);

    // Validate project data structure
    if (!isValidProjectData(projectData)) {
      throw new Error('Invalid project file format');
    }

    // Generate new project ID and save
    const newProjectId = generateProjectId();
    const projectPath = path.join(
      app.getPath('userData'),
      'projects',
      `${newProjectId}.json`
    );

    await fs.writeFile(
      projectPath,
      JSON.stringify({ ...projectData, id: newProjectId }, null, 2)
    );

    return { ...projectData, id: newProjectId } as ProjectData;
  } catch (error) {
    console.error('Import failed:', error);
    throw error;
  }
}

async function exportToDocx(
  project: ProjectData,
  filePath: string
): Promise<void> {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: project.name,
                bold: true,
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: project.content,
                size: 24,
              }),
            ],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  await fs.writeFile(filePath, buffer);
}

async function exportToPdf(
  project: ProjectData,
  filePath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const stream = fsSync.createWriteStream(filePath);

    doc.pipe(stream);
    // Add document content here based on project data
    // This is a placeholder - implement actual document structure
    doc.end();

    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

function isValidProjectData(data: unknown): data is ProjectData {
  return (
    typeof data === 'object' &&
    data !== null &&
    'name' in data &&
    typeof (data as ProjectData).name === 'string' &&
    'characters' in data &&
    Array.isArray((data as ProjectData).characters) &&
    'throughlines' in data &&
    Array.isArray((data as ProjectData).throughlines) &&
    'content' in data &&
    typeof (data as ProjectData).content === 'string'
  );
}

function generateProjectId(): string {
  return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
