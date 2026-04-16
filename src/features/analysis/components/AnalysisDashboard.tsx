import { AnalysisConfig } from '@/analysis/config/AnalysisConfig';
import styles from '@/features/analysis/components/AnalysisDashboard.module.scss';
import { AnalysisHistory } from '@/features/analysis/components/AnalysisHistory';
import { CharacterAnalysisPanel } from '@/features/analysis/components/CharacterAnalysisPanel';
import { EmotionAnalysisPanel } from '@/features/analysis/components/EmotionAnalysisPanel';
import { RealTimeAnalysis } from '@/features/analysis/components/RealTimeAnalysis';
import { SceneAnalysisPanel } from '@/features/analysis/components/SceneAnalysisPanel';
import { StoryPointsPanel } from '@/features/analysis/components/StoryPointsPanel';
import { StyleMetricsPanel } from '@/features/analysis/components/StyleMetricsPanel';
import { ThemeAnalysisPanel } from '@/features/analysis/components/ThemeAnalysisPanel';
import {
  AnalysisProgress,
  AnalysisResult,
  AnalysisType,
} from '@/features/analysis/components/types/analysis';
import { useEditorAnalysis } from '@/features/editor/hooks/useEditorAnalysis';
import { Box, CircularProgress, Tab, Tabs, Typography, useTheme } from '@mui/material';
import classNames from 'classnames';
import React, { useCallback, useEffect, useState } from 'react';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
  'aria-labelledby': string;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`analysis-tabpanel-${index}`}
      className={classNames(styles.tabContent, {
        [styles.active]: value === index,
      })}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface AnalysisDashboardProps {
  documentId: string;
  content: string;
  className?: string;
  onAnalysisComplete?: (result: AnalysisResult) => void;
  config?: Partial<AnalysisConfig>;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  documentId,
  content,
  className,
  onAnalysisComplete,
  config,
}) => {
  const theme = useTheme();
  const [tabIndex, setTabIndex] = useState(0);
  const [analysisHistory, setAnalysisHistory] = useState<
    Array<{
      timestamp: Date;
      result: AnalysisResult;
    }>
  >([]);
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);

  const analysisTypes: AnalysisType[] = [
    'character',
    'theme',
    'style',
    'emotion',
    'scene',
    'story',
    'visualization',
  ];
  const activeTab = analysisTypes[tabIndex];

  const handleProgress = useCallback((progress: AnalysisProgress) => {
    setProgress(progress);
  }, []);

  const handleError = useCallback((error: Error) => {
    console.error('Analysis error:', error);
    // You could add a toast notification here
  }, []);

  const { analysis, isAnalyzing } = useEditorAnalysis(
    {
      documentId,
      content,
      segments: [{ id: 'main', content }],
      lastAnalysisState: analysisHistory[0]?.result || {},
      onAnalysisComplete: result => {
        setAnalysisHistory(prev => [
          { timestamp: new Date(), result },
          ...prev.slice(0, 9), // Keep last 10 versions
        ]);
        onAnalysisComplete?.(result);
      },
    },
    {
      config,
      onProgress: handleProgress,
      onError: handleError,
    }
  );

  const handleRestoreVersion = useCallback(
    (result: AnalysisResult) => {
      onAnalysisComplete?.(result);
    },
    [onAnalysisComplete]
  );

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
  };

  const handleKeyNavigation = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        setTabIndex(prev => (prev > 0 ? prev - 1 : prev));
      } else if (event.key === 'ArrowRight') {
        setTabIndex(prev => (prev < analysisTypes.length - 1 ? prev + 1 : prev));
      }
    },
    [analysisTypes.length]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyNavigation);
    return () => {
      document.removeEventListener('keydown', handleKeyNavigation);
    };
  }, [handleKeyNavigation]);

  const renderProgressBar = () => {
    if (!progress || !isAnalyzing) {
      return null;
    }

    return (
      <Box
        role="progressbar"
        aria-valuenow={progress.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        sx={{
          position: 'relative',
          width: '100%',
          height: '4px',
          bgcolor: theme.palette.grey[200],
          mb: 2,
        }}
      >
        <Box
          sx={{
            width: `${progress.progress}%`,
            height: '100%',
            bgcolor: theme.palette.primary.main,
            transition: 'width 0.3s ease',
          }}
        />
        <Typography
          variant="caption"
          component="span"
          sx={{
            position: 'absolute',
            top: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          {progress.message}
        </Typography>
      </Box>
    );
  };

  const tabLabels = ['Characters', 'Themes', 'Style', 'Emotions', 'Scenes', 'Story Points'];

  return (
    <Box
      className={classNames(styles.container, className)}
      sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}
    >
      {renderProgressBar()}

      <Box sx={{ mb: 3 }}>
        <RealTimeAnalysis
          documentId={documentId}
          content={content}
          analysis={analysis}
          isAnalyzing={isAnalyzing}
        />
      </Box>

      <Box
        sx={{
          flex: 1,
          bgcolor: 'background.paper',
          borderRadius: 1,
          boxShadow: 1,
          overflow: 'hidden',
        }}
      >
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          aria-label="Analysis tabs"
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              minWidth: 120,
            },
          }}
        >
          {tabLabels.map((label, index) => (
            <Tab
              key={label}
              label={label}
              id={`analysis-tab-${index}`}
              aria-controls={`analysis-tabpanel-${index}`}
              sx={{ textTransform: 'none' }}
            />
          ))}
        </Tabs>

        <Box sx={{ position: 'relative' }}>
          {isAnalyzing && (
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 1,
              }}
            >
              <CircularProgress size={40} />
            </Box>
          )}

          <TabPanel value={tabIndex} index={0} aria-labelledby="analysis-tab-0">
            <CharacterAnalysisPanel
              documentId={documentId}
              content={content}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
            />
          </TabPanel>

          <TabPanel value={tabIndex} index={1} aria-labelledby="analysis-tab-1">
            <ThemeAnalysisPanel
              documentId={documentId}
              content={content}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
            />
          </TabPanel>

          <TabPanel value={tabIndex} index={2} aria-labelledby="analysis-tab-2">
            <StyleMetricsPanel
              documentId={documentId}
              content={content}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
            />
          </TabPanel>

          <TabPanel value={tabIndex} index={3} aria-labelledby="analysis-tab-3">
            <EmotionAnalysisPanel
              documentId={documentId}
              content={content}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
            />
          </TabPanel>

          <TabPanel value={tabIndex} index={4} aria-labelledby="analysis-tab-4">
            <SceneAnalysisPanel
              documentId={documentId}
              content={content}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
            />
          </TabPanel>

          <TabPanel value={tabIndex} index={5} aria-labelledby="analysis-tab-5">
            <StoryPointsPanel
              documentId={documentId}
              content={content}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
            />
          </TabPanel>
        </Box>
      </Box>

      <Box sx={{ mt: 3 }}>
        <AnalysisHistory
          history={analysisHistory}
          onRestoreVersion={handleRestoreVersion}
          activeAnalysis={analysis}
        />
      </Box>
    </Box>
  );
};
