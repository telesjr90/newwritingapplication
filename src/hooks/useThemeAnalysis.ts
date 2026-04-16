import { useCallback, useEffect, useState } from 'react';
import { Theme, themeAnalysis } from '@/hooks/services/analysis/themeAnalysis';

interface UseThemeAnalysisOptions {
  documentId: string;
  content: string;
  autoAnalyze?: boolean;
}

interface UseThemeAnalysisResult {
  themes: Theme[];
  isLoading: boolean;
  error: Error | null;
  analyze: () => Promise<void>;
  getTheme: (id: string) => Promise<Theme | undefined>;
  updateTheme: (theme: Theme) => Promise<void>;
  getRelatedThemes: (themeId: string) => Theme[];
}

export const useThemeAnalysis = ({
  documentId,
  content,
  autoAnalyze = true,
}: UseThemeAnalysisOptions): UseThemeAnalysisResult => {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const analyze = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const results = await themeAnalysis.analyzeDocument(documentId, content);
      setThemes(results);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to analyze themes'));
    } finally {
      setIsLoading(false);
    }
  }, [documentId, content]);

  const getTheme = useCallback(async (id: string) => {
    try {
      return await themeAnalysis.getTheme(id);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to get theme'));
      return undefined;
    }
  }, []);

  const updateTheme = useCallback(async (theme: Theme) => {
    try {
      await themeAnalysis.updateTheme(theme);
      setThemes(prev =>
        prev.map(t => t.id === theme.id ? theme : t)
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update theme'));
      throw err;
    }
  }, []);

  const getRelatedThemes = useCallback((themeId: string) => {
    const theme = themes.find(t => t.id === themeId);
    if (!theme) {return [];}

    return theme.relatedThemes
      .map(related => themes.find(t => t.id === related.themeId))
      .filter((t): t is Theme => t !== undefined)
      .sort((a, b) => {
        const aStrength = theme.relatedThemes.find(r => r.themeId === a.id)?.strength || 0;
        const bStrength = theme.relatedThemes.find(r => r.themeId === b.id)?.strength || 0;
        return bStrength - aStrength;
      });
  }, [themes]);

  // Load initial themes
  useEffect(() => {
    let mounted = true;

    const loadThemes = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const results = await themeAnalysis.getThemes(documentId);
        if (mounted) {
          setThemes(results);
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
  }, [documentId]);

  // Auto-analyze when content changes
  useEffect(() => {
    if (autoAnalyze && content) {
      analyze();
    }
  }, [autoAnalyze, content, analyze]);

  return {
    themes,
    isLoading,
    error,
    analyze,
    getTheme,
    updateTheme,
    getRelatedThemes,
  };
};
