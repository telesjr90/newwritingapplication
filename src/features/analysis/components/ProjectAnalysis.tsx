import { ErrorBoundary } from '@/components/ErrorBoundary';
import { CharacterAnalysis } from '@/features/analysis/components/sections/CharacterAnalysis';
import { LiteraryDevicesAnalysis } from '@/features/analysis/components/sections/LiteraryDevicesAnalysis';
import { NarrativeAnalysis } from '@/features/analysis/components/sections/NarrativeAnalysis';
import { ThemeAnalysis } from '@/features/analysis/components/sections/ThemeAnalysis';
import { useProjectAnalysis } from '@/features/analysis/hooks/useProjectAnalysis';
import { AnalysisResult, Theme } from '@/features/analysis/types';
import { Card, CircularProgress, Tab, Tabs } from '@mui/material';
import React, { Suspense, useMemo, useState } from 'react';
import styles from './ProjectAnalysis.module.scss';

interface ProjectConfig {
  title: string;
  author: string;
  type: string;
  genre: string;
  targetAudience: string;
  synopsis: string;
  analysis: {
    themes: Theme[];
    characters: Array<{
      name: string;
      role: string;
      traits: string[];
      relationships: Array<{
        with: string;
        type: string;
        description: string;
      }>;
      arc: {
        startingPoint: string;
        development: string[];
        endingPoint: string;
      };
    }>;
    settings: Array<{
      name: string;
      description: string;
      significance: string;
      timeframe: string;
      atmosphere: string;
      symbolism?: string;
    }>;
    literaryDevices: {
      symbolism: Array<{
        element: string;
        meaning: string;
        occurrences: number;
        context: string[];
      }>;
      irony: Array<{
        description: string;
        type: 'verbal' | 'situational' | 'dramatic';
        impact: string;
      }>;
      metaphors: Array<{
        phrase: string;
        meaning: string;
        context: string;
      }>;
      motifs: Array<{
        name: string;
        occurrences: string[];
        significance: string;
      }>;
    };
    style: {
      pov: string;
      tense: string;
      tone: string[];
      vocabulary: {
        complexity: number;
        uniqueWords: number;
        frequentWords: Array<{ word: string; count: number }>;
      };
    };
  };
}

interface ProjectAnalysisProps {
  config: ProjectConfig;
  content: string;
  onAnalysisComplete?: (result: AnalysisResult) => void;
  onError?: (error: Error) => void;
}

export const ProjectAnalysis: React.FC<ProjectAnalysisProps> = ({
  config,
  content,
  onAnalysisComplete,
  onError,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const { analysisResult, loading, error } = useProjectAnalysis(content, config);

  // Memoize section visibility based on project type
  const sections = useMemo(() => {
    const type = config.type.toLowerCase();
    return {
      showThemes: true,
      showCharacters: ['novel', 'short-story', 'screenplay'].includes(type),
      showNarrative: ['novel', 'short-story'].includes(type),
      showLiteraryDevices: ['novel', 'short-story', 'screenplay', 'poetry'].includes(type),
      showStyle: true,
    };
  }, [config.type]);

  // Handle analysis completion
  React.useEffect(() => {
    if (analysisResult && !loading && !error) {
      onAnalysisComplete?.(analysisResult);
    }
  }, [analysisResult, loading, error, onAnalysisComplete]);

  // Handle errors
  React.useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <CircularProgress />
        <p>Analyzing your project...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <p className={styles.errorMessage}>{error.message}</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className={styles.container}>
        <Tabs
          value={activeTab}
          onChange={(event: React.SyntheticEvent, newValue: number) => setActiveTab(newValue)}
          className={styles.tabs}
          variant="scrollable"
          scrollButtons="auto"
        >
          {sections.showThemes && <Tab label="Themes & Motifs" />}
          {sections.showCharacters && <Tab label="Characters" />}
          {sections.showNarrative && <Tab label="Narrative" />}
          {sections.showLiteraryDevices && <Tab label="Literary Devices" />}
          {sections.showStyle && <Tab label="Writing Style" />}
        </Tabs>

        <Card className={styles.content}>
          <Suspense fallback={<CircularProgress />}>
            {activeTab === 0 && sections.showThemes && (
              <ThemeAnalysis
                themes={config.analysis.themes}
                genre={config.genre}
                content={content}
                analysisResult={analysisResult?.themes}
              />
            )}

            {activeTab === 1 && sections.showCharacters && (
              <CharacterAnalysis
                characters={config.analysis.characters}
                content={content}
                analysisResult={analysisResult?.characters}
              />
            )}

            {activeTab === 2 && sections.showNarrative && (
              <NarrativeAnalysis
                settings={config.analysis.settings}
                synopsis={config.synopsis}
                content={content}
                analysisResult={analysisResult?.narrative}
              />
            )}

            {activeTab === 3 && sections.showLiteraryDevices && (
              <LiteraryDevicesAnalysis
                devices={config.analysis.literaryDevices}
                content={content}
                analysisResult={analysisResult?.literaryDevices}
              />
            )}

            {activeTab === 4 && sections.showStyle && (
              <StyleAnalysis
                style={config.analysis.style}
                content={content}
                analysisResult={analysisResult?.style}
              />
            )}
          </Suspense>
        </Card>
      </div>
    </ErrorBoundary>
  );
};
