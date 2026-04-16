import { useCallback, useEffect, useState } from 'react';
import { Document, documentStorage } from '@/hooks/services/storage/documentStorage';
import { useAutoSave } from '@/hooks/useAutoSave';

interface UseDocumentStorageOptions {
  id: string;
  autoSave?: boolean;
  autoSaveDelay?: number;
}

interface UseDocumentStorageResult {
  document: Document | null;
  content: string;
  isLoading: boolean;
  error: Error | null;
  setContent: (content: string) => void;
  save: () => Promise<void>;
  isSaved: boolean;
}

export const useDocumentStorage = ({
  id,
  autoSave = true,
  autoSaveDelay = 1000,
}: UseDocumentStorageOptions): UseDocumentStorageResult => {
  const [document, setDocument] = useState<Document | null>(null);
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load document
  useEffect(() => {
    let mounted = true;

    const loadDocument = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const doc = await documentStorage.getDocument(id);

        if (mounted) {
          setDocument(doc || null);
          setContent(doc?.content || '');
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Failed to load document'));
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadDocument();

    return () => {
      mounted = false;
    };
  }, [id]);

  // Save document
  const save = useCallback(async () => {
    if (!document) {return;}

    try {
      setError(null);
      const updatedDoc = await documentStorage.saveDocument({
        ...document,
        content,
      });
      setDocument(updatedDoc);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to save document'));
      throw err;
    }
  }, [document, content]);

  // Auto-save setup
  const { isSaved } = useAutoSave({
    value: content,
    onSave: save,
    delay: autoSaveDelay,
    enabled: autoSave && !!document,
  });

  // Content update handler
  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
  }, []);

  return {
    document,
    content,
    isLoading,
    error,
    setContent: handleContentChange,
    save,
    isSaved,
  };
};

export default useDocumentStorage;
