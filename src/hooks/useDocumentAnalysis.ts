import { Character } from '@/hooks/services/analysis/characterDetection';
import { StyleMetrics } from '@/hooks/services/analysis/styleMetrics';
import { Theme } from '@/hooks/services/analysis/themeAnalysis';
import { useCharacterAnalysis } from '@/hooks/useCharacterAnalysis';
import { useStyleMetrics } from '@/hooks/useStyleMetrics';
import { useThemeAnalysis } from '@/hooks/useThemeAnalysis';

interface UseDocumentAnalysisOptions {
  documentId: string;
  content: string;
  autoAnalyze?: boolean;
  styleAnalysisInterval?: number;
}

interface UseDocumentAnalysisResult {
  // Character Analysis
  characters: Character[];
  getCharacter: (id: string) => Promise<Character | undefined>;
  updateCharacter: (character: Character) => Promise<void>;

  // Theme Analysis
  themes: Theme[];
  getTheme: (id: string) => Promise<Theme | undefined>;
  updateTheme: (theme: Theme) => Promise<void>;
  getRelatedThemes: (themeId: string) => Theme[];

  // Style Metrics
  currentMetrics: StyleMetrics | null;
  metricsHistory: StyleMetrics[];
  getLatestMetrics: () => Promise<StyleMetrics | undefined>;

  // Common
  isLoading: boolean;
  error: Error | null;
  analyze: () => Promise<void>;
}

export const useDocumentAnalysis = ({
  documentId,
  content,
  autoAnalyze = true,
  styleAnalysisInterval = 30000,
}: UseDocumentAnalysisOptions): UseDocumentAnalysisResult => {
  const {
    characters,
    isLoading: charactersLoading,
    error: charactersError,
    analyze: analyzeCharacters,
    getCharacter,
    updateCharacter,
  } = useCharacterAnalysis({ documentId, content, autoAnalyze });

  const {
    themes,
    isLoading: themesLoading,
    error: themesError,
    analyze: analyzeThemes,
    getTheme,
    updateTheme,
    getRelatedThemes,
  } = useThemeAnalysis({ documentId, content, autoAnalyze });

  const {
    metrics: currentMetrics,
    history: metricsHistory,
    isLoading: metricsLoading,
    error: metricsError,
    analyze: analyzeMetrics,
    getLatestMetrics,
  } = useStyleMetrics({
    documentId,
    content,
    autoAnalyze,
    analysisInterval: styleAnalysisInterval,
  });

  const isLoading = charactersLoading || themesLoading || metricsLoading;
  const error = charactersError || themesError || metricsError;

  const analyze = async () => {
    await Promise.all([
      analyzeCharacters(),
      analyzeThemes(),
      analyzeMetrics(),
    ]);
  };

  return {
    // Character Analysis
    characters,
    getCharacter,
    updateCharacter,

    // Theme Analysis
    themes,
    getTheme,
    updateTheme,
    getRelatedThemes,

    // Style Metrics
    currentMetrics,
    metricsHistory,
    getLatestMetrics,

    // Common
    isLoading,
    error,
    analyze,
  };
};
