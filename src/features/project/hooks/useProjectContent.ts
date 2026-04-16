import { useSelector } from 'react-redux';
import { projectSelectors } from '../store/projectSlice';

interface Document {
  id: string;
  content: string;
}

interface Project {
  id: string;
  documents?: Document[];
}

interface UseProjectContentResult {
  content: string;
  documentId: string;
  isLoading: boolean;
  error: string | null;
}

export const useProjectContent = (): UseProjectContentResult => {
  const currentProject = useSelector(projectSelectors.selectCurrentProject);

  if (!currentProject) {
    return {
      content: '',
      documentId: '',
      isLoading: false,
      error: 'No project selected',
    };
  }

  // For now, we'll concatenate all document contents
  // In a real implementation, you might want to be more selective
  const content = currentProject.documents?.map((doc: Document) => doc.content).join('\n') || '';

  return {
    content,
    documentId: currentProject.id,
    isLoading: false,
    error: null,
  };
};
