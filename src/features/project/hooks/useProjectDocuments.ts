import { useCallback } from 'react';
import { Project } from '@/features/project/hooks/types';
import { useProject } from '@/features/project/hooks/useProject';

interface DocumentData {
  title: string;
  content: string;
}

export const useProjectDocuments = (projectId: string) => {
  const { projects, updateProject } = useProject();
  const project = projects.find(p => p.id === projectId);

  // Create new document
  const createDocument = useCallback(
    async (data: DocumentData) => {
      if (!project) {return;}

      const now = Date.now();
      const newDocument = {
        id: `doc_${now}_${Math.random().toString(36).substring(2, 9)}`,
        title: data.title,
        content: data.content,
        createdAt: now,
        updatedAt: now,
      };

      const updatedProject: Project = {
        ...project,
        documents: [...project.documents, newDocument],
        wordCount:
          project.wordCount + (data.content.match(/\b\w+\b/g)?.length || 0),
      };

      await updateProject(projectId, updatedProject);
      return newDocument;
    },
    [project, projectId, updateProject]
  );

  // Update document
  const updateDocument = useCallback(
    async (documentId: string, data: Partial<DocumentData>) => {
      if (!project) {return;}

      const documentIndex = project.documents.findIndex(
        d => d.id === documentId
      );
      if (documentIndex === -1) {return;}

      const oldDocument = project.documents[documentIndex];
      const oldWordCount = oldDocument.content.match(/\b\w+\b/g)?.length || 0;
      const newWordCount =
        (data.content?.match(/\b\w+\b/g)?.length || oldWordCount) -
        oldWordCount;

      const updatedDocument = {
        ...oldDocument,
        ...data,
        updatedAt: Date.now(),
      };

      const updatedDocuments = [...project.documents];
      updatedDocuments[documentIndex] = updatedDocument;

      const updatedProject: Project = {
        ...project,
        documents: updatedDocuments,
        wordCount: project.wordCount + newWordCount,
        updatedAt: Date.now(),
      };

      await updateProject(projectId, updatedProject);
      return updatedDocument;
    },
    [project, projectId, updateProject]
  );

  // Delete document
  const deleteDocument = useCallback(
    async (documentId: string) => {
      if (!project) {return;}

      const document = project.documents.find(d => d.id === documentId);
      if (!document) {return;}

      const wordCount = document.content.match(/\b\w+\b/g)?.length || 0;
      const updatedProject: Project = {
        ...project,
        documents: project.documents.filter(d => d.id !== documentId),
        wordCount: project.wordCount - wordCount,
        updatedAt: Date.now(),
      };

      await updateProject(projectId, updatedProject);
    },
    [project, projectId, updateProject]
  );

  // Get document by ID
  const getDocument = useCallback(
    (documentId: string) => {
      return project?.documents.find(d => d.id === documentId);
    },
    [project]
  );

  // Calculate document statistics
  const getDocumentStats = useCallback(
    (documentId: string) => {
      const document = getDocument(documentId);
      if (!document) {return null;}

      const wordCount = document.content.match(/\b\w+\b/g)?.length || 0;
      const charCount = document.content.length;
      const sentenceCount =
        document.content.match(/[.!?]+(?=\s+|$)/g)?.length || 0;
      const paragraphCount =
        document.content.split('\n').filter(line => line.trim().length > 0)
          .length || 0;

      return {
        wordCount,
        charCount,
        sentenceCount,
        paragraphCount,
        lastUpdated: new Date(document.updatedAt),
      };
    },
    [getDocument]
  );

  return {
    documents: project?.documents || [],
    createDocument,
    updateDocument,
    deleteDocument,
    getDocument,
    getDocumentStats,
  };
};
