import { Box, CircularProgress, Paper, Tab, Tabs, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import type { AnalysisProgress, AnalysisResult } from '../../services/analysis/AnalysisService';
import { analysisService } from '../../services/analysis/AnalysisService';
import { CharacterNetworkVisualization } from '../CharacterNetwork/CharacterNetworkVisualization';
import { ThemeProgressionVisualization } from '../ThemeProgression/ThemeProgressionVisualization';

interface AnalysisVisualizationProps {
  documentId: string;
  content: string;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <Box role="tabpanel" hidden={value !== index} sx={{ p: 2 }}>
    {value === index && children}
  </Box>
);

export const AnalysisVisualization: React.FC<AnalysisVisualizationProps> = ({
  documentId,
  content,
  onAnalysisComplete,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysisProgress = useCallback((progress: AnalysisProgress) => {
    setProgress(progress);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const runAnalysis = async () => {
      try {
        // Subscribe to analysis progress events
        analysisService.on('progress', handleAnalysisProgress);

        // Run analysis
        const result = await analysisService.analyze(documentId, content);

        if (isMounted) {
          setAnalysisResult(result);
          onAnalysisComplete?.(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Analysis failed');
        }
      } finally {
        analysisService.removeListener('progress', handleAnalysisProgress);
      }
    };

    runAnalysis();

    return () => {
      isMounted = false;
      analysisService.removeListener('progress', handleAnalysisProgress);
    };
  }, [documentId, content, onAnalysisComplete, handleAnalysisProgress]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  if (error) {
    return (
      <Paper elevation={3} sx={{ p: 2 }}>
        <Typography color="error">Error: {error}</Typography>
      </Paper>
    );
  }

  if (!analysisResult) {
    return (
      <Paper elevation={3} sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CircularProgress size={24} />
          <Typography>
            {progress?.message || 'Analyzing document...'}
            {progress?.progress > 0 && ` (${Math.round(progress.progress)}%)`}
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper elevation={3}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Character Network" />
          <Tab label="Theme Progression" />
          <Tab label="Metrics" />
        </Tabs>
      </Box>

      <TabPanel value={activeTab} index={0}>
        <CharacterNetworkVisualization
          data={{
            nodes: analysisResult.characters.nodes,
            links: analysisResult.characters.relationships,
          }}
          width={800}
          height={600}
        />
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <ThemeProgressionVisualization
          data={{
            occurrences: analysisResult.themes.progression,
            themes: Object.keys(analysisResult.themes.themes),
          }}
        />
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Analysis Metrics
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="subtitle2">Readability Score</Typography>
              <Typography variant="h4">{analysisResult.metrics.readability.toFixed(1)}</Typography>
            </Paper>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="subtitle2">Complexity Score</Typography>
              <Typography variant="h4">{analysisResult.metrics.complexity.toFixed(1)}</Typography>
            </Paper>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="subtitle2">Coherence Score</Typography>
              <Typography variant="h4">{analysisResult.metrics.coherence.toFixed(1)}</Typography>
            </Paper>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="subtitle2">Engagement Score</Typography>
              <Typography variant="h4">{analysisResult.metrics.engagement.toFixed(1)}</Typography>
            </Paper>
          </Box>
        </Box>
      </TabPanel>
    </Paper>
  );
};
