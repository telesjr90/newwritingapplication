import { CharacterList } from '@/components/analysis/Lists/CharacterList';
import { StyleList } from '@/components/analysis/Lists/StyleList';
import { AnalysisTabs } from '@/components/analysis/Tabs/AnalysisTabs';
import { StyleMetrics } from '@/components/analysis/Visualizations/StyleMetrics';
import { ThemeGraph } from '@/components/analysis/Visualizations/ThemeGraph';
import styles from '@/features/analysis/components/AnalysisPipeline.module.scss';
import { BeliefAnalysisSystem } from '@/features/analysis/components/systems/BeliefAnalysisSystem';
import ThemeList from '@/features/analysis/components/theme/ThemeList';
import {
  AnalysisProgress,
  AnalysisStatus,
  Character,
  CharacterLink,
  CharacterNode,
  StyleMetric,
  Theme,
} from '@/features/analysis/components/types/analysis';
import { CharacterNetwork } from '@/features/analysis/components/visualization/CharacterNetwork/CharacterNetwork';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import BrushIcon from '@mui/icons-material/Brush';
import PeopleIcon from '@mui/icons-material/People';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button, LinearProgress, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';

interface AnalysisFeature {
  id: string;
  name: string;
  stage: 'initial' | 'standard' | 'deep';
  priority: 'high' | 'medium' | 'low';
  timeout: number;
  dependencies?: string[];
}

interface StageTimeouts {
  initial: number;
  standard: number;
  deep: number;
}

interface BasicAnalysis {
  wordCount: number;
  readingTime: number;
  complexity: {
    sentences: number;
    avgWordLength: number;
    readabilityScore: number;
  };
  timestamp: number;
}

interface DetailedAnalysis extends BasicAnalysis {
  characters: Character[];
  themes: Theme[];
  sentiment: {
    overall: number;
    progression: { position: number; value: number }[];
  };
  timestamp: number;
}

interface CompleteAnalysis extends DetailedAnalysis {
  plotStructure: {
    scenes: Array<{
      start: number;
      end: number;
      type: string;
      characters: string[];
    }>;
    throughlines: string[];
    tension: {
      points: number[];
      peaks: number[];
      valleys: number[];
      average: number;
    };
    pacing: {
      overall: number;
      variations: number[];
    };
  };
  styleMetrics: {
    frequency: number;
    markers: Record<string, number>;
    examples: Array<{
      type: string;
      text: string;
      position: number;
    }>;
  };
  relationships: CharacterLink[];
}

interface AnalysisPipelineProps {
  text: string;
  onAnalysisComplete?: (results: CompleteAnalysis) => void;
  onAnalysisProgress?: (progress: AnalysisProgress) => void;
  onAnalysisError?: (error: Error) => void;
  features?: AnalysisFeature[];
  timeouts?: Partial<StageTimeouts>;
  priorities?: Array<'high' | 'medium' | 'low'>;
}

const defaultTimeouts: StageTimeouts = {
  initial: 100,
  standard: 500,
  deep: 2000,
};

const defaultFeatures: AnalysisFeature[] = [
  {
    id: 'basic-metrics',
    name: 'Basic Text Metrics',
    stage: 'initial',
    priority: 'high',
    timeout: 100,
  },
  {
    id: 'character-beliefs',
    name: 'Character Belief Analysis',
    stage: 'deep',
    priority: 'medium',
    timeout: 2000,
    dependencies: ['basic-metrics'],
  },
];

export const AnalysisPipeline: React.FC<AnalysisPipelineProps> = ({
  text,
  onAnalysisComplete,
  onAnalysisProgress,
  onAnalysisError,
  features = defaultFeatures,
  timeouts = defaultTimeouts,
  priorities = ['high', 'medium', 'low'],
}) => {
  const [activeTab, setActiveTab] = useState<string>('characters');
  const [currentStage, setCurrentStage] = useState<'initial' | 'standard' | 'deep'>('initial');
  const [progress, setProgress] = useState<AnalysisProgress>({
    status: AnalysisStatus.IDLE,
    progress: 0,
    stage: 'initial',
  });
  const [results, setResults] = useState<Partial<CompleteAnalysis>>({});
  const [error, setError] = useState<Error | null>(null);

  const beliefSystem = new BeliefAnalysisSystem();

  const updateProgress = useCallback(
    (stage: 'initial' | 'standard' | 'deep', percent: number, message?: string) => {
      const newProgress: AnalysisProgress = {
        status: AnalysisStatus.ANALYZING,
        progress: percent,
        stage,
        message,
        startTime: progress.startTime || Date.now(),
      };
      setProgress(newProgress);
      onAnalysisProgress?.(newProgress);
    },
    [progress.startTime, onAnalysisProgress]
  );

  const performBasicAnalysis = useCallback(async (): Promise<BasicAnalysis> => {
    updateProgress('initial', 10, 'Performing basic text analysis');

    // Basic text analysis logic here
    const basicAnalysis: BasicAnalysis = {
      wordCount: text.split(/\s+/).length,
      readingTime: Math.ceil(text.split(/\s+/).length / 200), // Avg reading speed
      complexity: {
        sentences: text.split(/[.!?]+/).length,
        avgWordLength: text.length / text.split(/\s+/).length,
        readabilityScore: 0, // Implement readability scoring
      },
      timestamp: Date.now(),
    };

    updateProgress('initial', 30, 'Basic analysis complete');
    return basicAnalysis;
  }, [text, updateProgress]);

  const performDetailedAnalysis = useCallback(
    async (basicResults: BasicAnalysis): Promise<DetailedAnalysis> => {
      updateProgress('standard', 40, 'Performing detailed analysis');

      // Detailed analysis including character beliefs
      const detailedAnalysis: DetailedAnalysis = {
        ...basicResults,
        characters: [],
        themes: [],
        sentiment: {
          overall: 0,
          progression: [],
        },
        timestamp: Date.now(),
      };

      updateProgress('standard', 60, 'Detailed analysis complete');
      return detailedAnalysis;
    },
    [updateProgress]
  );

  const performDeepAnalysis = useCallback(
    async (detailedResults: DetailedAnalysis): Promise<CompleteAnalysis> => {
      updateProgress('deep', 70, 'Performing deep analysis');

      // Analyze character beliefs
      const characterIds = detailedResults.characters.map(c => c.name);
      const beliefResults = await beliefSystem.batchAnalyzeBeliefs(text, characterIds);

      const completeAnalysis: CompleteAnalysis = {
        ...detailedResults,
        plotStructure: {
          scenes: [],
          throughlines: [],
          tension: {
            points: [],
            peaks: [],
            valleys: [],
            average: 0,
          },
          pacing: {
            overall: 0,
            variations: [],
          },
        },
        styleMetrics: {
          frequency: 0,
          markers: {},
          examples: [],
        },
        relationships: [],
        timestamp: Date.now(),
      };

      updateProgress('deep', 100, 'Analysis complete');
      return completeAnalysis;
    },
    [text, beliefSystem, updateProgress]
  );

  const runAnalysis = useCallback(async () => {
    try {
      setProgress({
        status: AnalysisStatus.ANALYZING,
        progress: 0,
        stage: 'initial',
        startTime: Date.now(),
      });

      // Run analysis pipeline stages
      const basicResults = await performBasicAnalysis();
      setResults(basicResults);
      setCurrentStage('standard');

      const detailedResults = await performDetailedAnalysis(basicResults);
      setResults(detailedResults);
      setCurrentStage('deep');

      const completeResults = await performDeepAnalysis(detailedResults);
      setResults(completeResults);

      setProgress({
        status: AnalysisStatus.COMPLETE,
        progress: 100,
        stage: 'deep',
        startTime: progress.startTime,
        endTime: Date.now(),
      });

      onAnalysisComplete?.(completeResults);
    } catch (err) {
      console.error('Analysis pipeline error:', err);
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setProgress({
        status: AnalysisStatus.ERROR,
        progress: progress.progress,
        stage: currentStage,
        error: error.message,
        startTime: progress.startTime,
        endTime: Date.now(),
      });
      onAnalysisError?.(error);
    }
  }, [
    performBasicAnalysis,
    performDetailedAnalysis,
    performDeepAnalysis,
    progress.startTime,
    currentStage,
    onAnalysisComplete,
    onAnalysisError,
  ]);

  useEffect(() => {
    if (text && progress.status === AnalysisStatus.IDLE) {
      runAnalysis();
    }
  }, [text, progress.status, runAnalysis]);

  const handleRefresh = useCallback(() => {
    setError(null);
    setProgress({ status: AnalysisStatus.IDLE, progress: 0, stage: 'initial' });
  }, []);

  const tabs = [
    {
      id: 'characters',
      label: 'Characters',
      icon: <PeopleIcon />,
      content: (
        <Box className={styles.tabContent}>
          <Box className={styles.visualizationSection}>
            <Typography variant="h6" component="h2">
              Character Network
            </Typography>
            <CharacterNetwork
              nodes={
                results.characters?.map(
                  (char): CharacterNode => ({
                    id: char.name,
                    name: char.name,
                    group: 'primary',
                    size: char.mentions,
                  })
                ) || []
              }
              links={results.relationships || []}
            />
          </Box>
          <Box className={styles.listSection}>
            <Typography variant="h6" component="h2">
              Character List
            </Typography>
            <CharacterList characters={results.characters || []} />
          </Box>
        </Box>
      ),
    },
    {
      id: 'themes',
      label: 'Themes',
      icon: <AutoStoriesIcon />,
      content: (
        <Box className={styles.tabContent}>
          <Box className={styles.visualizationSection}>
            <Typography variant="h6" component="h2">
              Theme Analysis
            </Typography>
            <ThemeGraph
              themes={
                results.themes?.map(theme => ({
                  ...theme,
                  weight: theme.strength,
                })) || []
              }
            />
          </Box>
          <Box className={styles.listSection}>
            <Typography variant="h6" component="h2">
              Theme List
            </Typography>
            <ThemeList themes={results.themes || []} onSelect={() => {}} />
          </Box>
        </Box>
      ),
    },
    {
      id: 'style',
      label: 'Style',
      icon: <BrushIcon />,
      content: (
        <Box className={styles.tabContent}>
          <Box className={styles.visualizationSection}>
            <Typography variant="h6" component="h2">
              Style Metrics
            </Typography>
            <StyleMetrics
              metrics={Object.entries(results.styleMetrics?.markers || {}).map(
                ([category, value]): StyleMetric => ({
                  category,
                  value: value as number,
                  benchmark: 50,
                  details: results.styleMetrics?.examples.map(ex => ex.text) || [],
                })
              )}
            />
          </Box>
          <Box className={styles.listSection}>
            <Typography variant="h6" component="h2">
              Style Details
            </Typography>
            <StyleList
              metrics={Object.entries(results.styleMetrics?.markers || {}).map(
                ([category, value]): StyleMetric => ({
                  category,
                  value: value as number,
                  benchmark: 50,
                  details: results.styleMetrics?.examples.map(ex => ex.text) || [],
                })
              )}
            />
          </Box>
        </Box>
      ),
    },
  ];

  return (
    <Box className={styles.container}>
      <Box className={styles.header}>
        <Typography variant="h5" component="h1">
          Document Analysis
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleRefresh}
          disabled={progress.status === AnalysisStatus.ANALYZING}
          startIcon={<RefreshIcon />}
        >
          Refresh Analysis
        </Button>
      </Box>

      {progress.status === AnalysisStatus.ANALYZING && (
        <Box className={styles.progressContainer}>
          <Box className={styles.progressBar}>
            <LinearProgress variant="determinate" value={progress.progress} />
          </Box>
          <Typography className={styles.progressText}>
            {progress.message || `Analyzing content... ${Math.round(progress.progress)}%`}
          </Typography>
        </Box>
      )}

      <Box className={styles.tabsContainer}>
        <AnalysisTabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
      </Box>

      {progress.status === AnalysisStatus.ERROR && (
        <Box className={styles.errorContainer}>
          <Typography className={styles.errorTitle} variant="h6">
            Analysis Error
          </Typography>
          <Typography className={styles.errorMessage}>{error?.message}</Typography>
          <Button
            variant="contained"
            color="error"
            onClick={handleRefresh}
            className={styles.retryButton}
          >
            Retry Analysis
          </Button>
        </Box>
      )}
    </Box>
  );
};
