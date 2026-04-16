import { useCallback, useEffect, useMemo, useState } from 'react';
import { characterDetection } from '@/features/analysis/hooks/services/analysis/characterDetection';
import {
  adaptFeatureCharacter,
  adaptServiceCharacter,
  adaptServiceCharacters
} from '@/features/analysis/hooks/adapters';
import {
  Character,
  CharacterAnalysisResult,
  CharacterArc,
  Relationship
} from '@/features/analysis/hooks/types';

interface UseCharacterAnalysisOptions {
  documentId?: string;
  content?: string;
  initialData?: CharacterAnalysisResult;
  autoAnalyze?: boolean;
}

interface UseCharacterAnalysisResult {
  // Analysis state
  characters: Character[];
  isLoading: boolean;
  error: Error | null;

  // Character selection
  selectedCharacter: Character | null;
  setSelectedCharacter: (character: Character | null) => void;

  // Relationships and arcs
  relationships: Relationship[];
  arcs: CharacterArc[];

  // Actions
  analyze: () => Promise<void>;
  getCharacter: (id: string) => Promise<Character | undefined>;
  updateCharacter: (character: Character) => Promise<void>;
  updateCharacterTrait: (characterId: string, trait: string, value: string) => void;
}

/**
 * Hook for managing character analysis functionality
 * Combines document analysis and character relationship/arc visualization
 */
export const useCharacterAnalysis = ({
  documentId,
  content,
  initialData,
  autoAnalyze = true,
}: UseCharacterAnalysisOptions = {}): UseCharacterAnalysisResult => {
  // Analysis state
  const [analysisData, setAnalysisData] = useState<CharacterAnalysisResult | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  // Derived state
  const characters = useMemo(() => analysisData?.characters ?? [], [analysisData]);

  // Filter relationships for selected character
  const relationships = useMemo(() => {
    if (!selectedCharacter || !analysisData) {return [];}
    return analysisData.relationships.filter(
      rel =>
        rel.source === selectedCharacter.id ||
        rel.target === selectedCharacter.id
    );
  }, [analysisData, selectedCharacter]);

  // Filter arcs for selected character
  const arcs = useMemo(() => {
    if (!selectedCharacter || !analysisData) {return [];}
    return analysisData.arcs.filter(arc => arc.characterId === selectedCharacter.id);
  }, [analysisData, selectedCharacter]);

  // Analysis actions
  const analyze = useCallback(async () => {
    if (!documentId || !content) {return;}

    try {
      setIsLoading(true);
      setError(null);
      const serviceResults = await characterDetection.analyzeDocument(documentId, content);
      const results = adaptServiceCharacters(serviceResults);
      setAnalysisData(prevData => ({
        ...prevData,
        ...results,
      }));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to analyze characters'));
    } finally {
      setIsLoading(false);
    }
  }, [documentId, content]);

  const getCharacter = useCallback(async (id: string) => {
    try {
      const serviceCharacter = await characterDetection.getCharacter(id);
      return serviceCharacter ? adaptServiceCharacter(serviceCharacter) : undefined;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to get character'));
      return undefined;
    }
  }, []);

  const updateCharacter = useCallback(async (character: Character) => {
    try {
      const serviceCharacter = adaptFeatureCharacter(character);
      await characterDetection.updateCharacter(serviceCharacter);
      setAnalysisData(prevData => prevData ? {
        ...prevData,
        characters: prevData.characters.map(char =>
          char.id === character.id ? character : char
        ),
      } : null);

      if (selectedCharacter?.id === character.id) {
        setSelectedCharacter(character);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update character'));
      throw err;
    }
  }, [selectedCharacter]);

  const updateCharacterTrait = useCallback(
    (characterId: string, trait: string, value: string) => {
      const character = characters.find(c => c.id === characterId);
      if (!character) {return;}

      const updatedCharacter = {
        ...character,
        [trait]: value,
      };

      updateCharacter(updatedCharacter).catch(err => {
        setError(err instanceof Error ? err : new Error('Failed to update character trait'));
      });
    },
    [characters, updateCharacter]
  );

  // Load initial characters
  useEffect(() => {
    if (!documentId || initialData) {return;}

    let mounted = true;

    const loadCharacters = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const serviceResults = await characterDetection.getCharacters(documentId);
        if (mounted) {
          const results = adaptServiceCharacters(serviceResults);
          setAnalysisData(prevData => ({
            ...prevData,
            ...results,
          }));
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
  }, [documentId, initialData]);

  // Auto-analyze when content changes
  useEffect(() => {
    if (autoAnalyze && content && documentId) {
      analyze();
    }
  }, [autoAnalyze, content, documentId, analyze]);

  return {
    // Analysis state
    characters,
    isLoading,
    error,

    // Character selection
    selectedCharacter,
    setSelectedCharacter,

    // Relationships and arcs
    relationships,
    arcs,

    // Actions
    analyze,
    getCharacter,
    updateCharacter,
    updateCharacterTrait,
  };
};
