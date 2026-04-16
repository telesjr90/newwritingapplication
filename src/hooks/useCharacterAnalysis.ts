import { useCallback, useEffect, useState } from 'react';
import { Character, characterDetection } from '@/hooks/services/analysis/characterDetection';

interface UseCharacterAnalysisOptions {
  documentId: string;
  content: string;
  autoAnalyze?: boolean;
}

interface UseCharacterAnalysisResult {
  characters: Character[];
  isLoading: boolean;
  error: Error | null;
  analyze: () => Promise<void>;
  getCharacter: (id: string) => Promise<Character | undefined>;
  updateCharacter: (character: Character) => Promise<void>;
}

export const useCharacterAnalysis = ({
  documentId,
  content,
  autoAnalyze = true,
}: UseCharacterAnalysisOptions): UseCharacterAnalysisResult => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const analyze = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const results = await characterDetection.analyzeDocument(documentId, content);
      setCharacters(results);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to analyze characters'));
    } finally {
      setIsLoading(false);
    }
  }, [documentId, content]);

  const getCharacter = useCallback(async (id: string) => {
    try {
      return await characterDetection.getCharacter(id);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to get character'));
      return undefined;
    }
  }, []);

  const updateCharacter = useCallback(async (character: Character) => {
    try {
      await characterDetection.updateCharacter(character);
      setCharacters(prev =>
        prev.map(char => char.id === character.id ? character : char)
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update character'));
      throw err;
    }
  }, []);

  // Load initial characters
  useEffect(() => {
    let mounted = true;

    const loadCharacters = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const results = await characterDetection.getCharacters(documentId);
        if (mounted) {
          setCharacters(results);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Failed to load characters'));
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadCharacters();

    return () => {
      mounted = false;
    };
  }, [documentId]);

  // Auto-analyze when content changes
  useEffect(() => {
    if (autoAnalyze && content) {
      analyze();
    }
  }, [autoAnalyze, content, analyze]);

  return {
    characters,
    isLoading,
    error,
    analyze,
    getCharacter,
    updateCharacter,
  };
};
