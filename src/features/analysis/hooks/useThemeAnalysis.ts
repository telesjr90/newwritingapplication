import { useCallback, useEffect, useMemo, useState } from 'react';
import { themeAnalysis } from '@/features/analysis/hooks/services/analysis/themeAnalysis';
import {
    adaptFeatureTheme,
    adaptServiceTheme,
    adaptServiceThemes
} from '@/features/analysis/hooks/adapters';
import {
    Motif,
    Symbol, Theme,
    ThemeAnalysisResult
} from '@/features/analysis/hooks/types';

interface UseThemeAnalysisOptions {
  documentId?: string;
  content?: string;
  initialData?: ThemeAnalysisResult;
  autoAnalyze?: boolean;
}

interface UseThemeAnalysisResult {
  // Analysis state
  themes: Theme[];
  motifs: Motif[];
  symbols: symbol[];
  isLoading: boolean;
  error: Error | null;

  // Theme selection
  selectedTheme: Theme | null;
  setSelectedTheme: (theme: Theme | null) => void;

  // Theme relationships
  relatedThemes: Theme[];

  // Actions
  analyze: () => Promise<void>;
  getTheme: (id: string) => Promise<Theme | undefined>;
  updateTheme: (theme: Theme) => Promise<void>;
  updateThemeAttribute: (themeId: string, attribute: string, value: string) => void;
}

/**
 * Hook for managing theme analysis functionality
 * Combines document analysis and theme relationship visualization
 */
export const useThemeAnalysis = ({
  documentId,
  content,
  initialData,
  autoAnalyze = true,
}: UseThemeAnalysisOptions = {}): UseThemeAnalysisResult => {
  // Analysis state
  const [analysisData, setAnalysisData] = useState<ThemeAnalysisResult | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);

  // Derived state
  const themes = useMemo(() => analysisData?.themes ?? [], [analysisData]);
  const motifs = useMemo(() => analysisData?.motifs ?? [], [analysisData]);
  const symbols = useMemo(() => analysisData?.symbolism ?? [], [analysisData]);

  // Get related themes for selected theme
  const relatedThemes = useMemo(() => {
    if (!selectedTheme || !themes.length) {return [];}

    return selectedTheme.occurrences
      .map(occurrence => {
        // Find themes that share the same context
        return themes.filter(
          theme =>
            theme.id !== selectedTheme.id &&
            theme.occurrences.some(
              themeOccurrence =>
                themeOccurrence.chapter === occurrence.chapter &&
                themeOccurrence.context === occurrence.context
            )
        );
      })
      .flat()
      .filter((theme, index, self) =>
        // Remove duplicates
        index === self.findIndex(t => t.id === theme.id)
      )
      .sort((a, b) => {
        // Sort by number of shared contexts
        const aShared = a.occurrences.filter(occA =>
          selectedTheme.occurrences.some(
            occB =>
              occA.chapter === occB.chapter &&
              occA.context === occB.context
          )
        ).length;

        const bShared = b.occurrences.filter(occA =>
          selectedTheme.occurrences.some(
            occB =>
              occA.chapter === occB.chapter &&
              occA.context === occB.context
          )
        ).length;

        return bShared - aShared;
      });
  }, [selectedTheme, themes]);

  // Analysis actions
  const analyze = useCallback(async () => {
    if (!documentId || !content) {return;}

    try {
      setIsLoading(true);
      setError(null);
      const serviceResults = await themeAnalysis.analyzeDocument(documentId, content);
      const results = adaptServiceThemes(serviceResults);
      setAnalysisData(prevData => ({
        ...prevData,
        ...results,
      }));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to analyze themes'));
    } finally {
      setIsLoading(false);
    }
  }, [documentId, content]);

  const getTheme = useCallback(async (id: string) => {
    try {
      const serviceTheme = await themeAnalysis.getTheme(id);
      return serviceTheme ? adaptServiceTheme(serviceTheme) : undefined;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to get theme'));
      return undefined;
    }
  }, []);

  const updateTheme = useCallback(async (theme: Theme) => {
    try {
      const serviceTheme = adaptFeatureTheme(theme);
      await themeAnalysis.updateTheme(serviceTheme);
      setAnalysisData(prevData => prevData ? {
        ...prevData,
        themes: prevData.themes.map(t =>
          t.id === theme.id ? theme : t
        ),
      } : null);

      if (selectedTheme?.id === theme.id) {
        setSelectedTheme(theme);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update theme'));
      throw err;
    }
  }, [selectedTheme]);

  const updateThemeAttribute = useCallback(
    (themeId: string, attribute: string, value: string) => {
      const theme = themes.find(t => t.id === themeId);
      if (!theme) {return;}

      const updatedTheme = {
        ...theme,
        [attribute]: value,
      };

      updateTheme(updatedTheme).catch(err => {
        setError(err instanceof Error ? err : new Error('Failed to update theme attribute'));
      });
    },
    [themes, updateTheme]
  );

  // Load initial themes
  useEffect(() => {
    if (!documentId || initialData) {return;}

    let mounted = true;

    const loadThemes = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const serviceResults = await themeAnalysis.getThemes(documentId);
        if (mounted) {
          const results = adaptServiceThemes(serviceResults);
          setAnalysisData(prevData => ({
            ...prevData,
            ...results,
          }));
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Failed to load themes'));
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadThemes();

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
    themes,
    motifs,
    symbols,
    isLoading,
    error,

    // Theme selection
    selectedTheme,
    setSelectedTheme,

    // Theme relationships
    relatedThemes,

    // Actions
    analyze,
    getTheme,
    updateTheme,
    updateThemeAttribute,
  };
};
