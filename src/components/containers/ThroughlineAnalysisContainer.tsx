import { Box, Button, CircularProgress, Paper, Tab, Tabs } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import { useWebSocket } from '@/components/containers/hooks/useWebSocket';
import { nlpAnalysisService } from '@/components/containers/services/nlpAnalysis';
import {
  AnalysisUpdate,
  Conflict,
  NarrativeArc,
  Theme,
  ThroughlineAnalysis,
  VisualizationOptions,
} from '@/components/containers/types/throughline';
import { ConflictEditor } from '@/components/containers/editors/ConflictEditor';
import { StoryArcEditor } from '@/components/containers/editors/StoryArcEditor';
import { ThemeEditor } from '@/components/containers/editors/ThemeEditor';
import { ThroughlineVisualization } from '@/components/containers/visualization/ThroughlineVisualization';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <Box
    role="tabpanel"
    hidden={value !== index}
    id={`throughline-tabpanel-${index}`}
    aria-labelledby={`throughline-tab-${index}`}
    sx={{ p: 3 }}
  >
    {value === index && children}
  </Box>
);

interface ThroughlineAnalysisContainerProps {
  initialAnalysis?: ThroughlineAnalysis;
  availableCharacters: Array<{ id: string; name: string }>;
  wsEndpoint: string;
  onAnalysisUpdate?: (analysis: ThroughlineAnalysis) => void;
}

export const ThroughlineAnalysisContainer: React.FC<
  ThroughlineAnalysisContainerProps
> = ({
  initialAnalysis,
  availableCharacters,
  wsEndpoint,
  onAnalysisUpdate,
}) => {
  const [analysis, setAnalysis] = useState<ThroughlineAnalysis>(
    initialAnalysis || {
      arcs: [],
      globalThemes: [],
      version: '1.0.0',
      lastUpdated: Date.now(),
      metadata: new Map(),
    }
  );

  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedArc, setSelectedArc] = useState<NarrativeArc | undefined>();
  const [selectedTheme, setSelectedTheme] = useState<Theme | undefined>();
  const [selectedConflict, setSelectedConflict] = useState<
    Conflict | undefined
  >();
  const [analyzing, setAnalyzing] = useState(false);
  const [visualizationOptions, setVisualizationOptions] =
    useState<VisualizationOptions>({
      timelineLayout: 'linear',
      showEmotionalArcs: true,
      showThemeOverlays: true,
      showCharacterPaths: true,
      showConflicts: true,
      detailLevel: 'high',
      colorScheme: 'default',
    });

  // WebSocket connection for real-time updates
  const { connected, sendMessage } = useWebSocket(wsEndpoint, {
    onMessage: (data: AnalysisUpdate) => {
      if (data.type === 'analysis_update') {
        const updatedAnalysis =
          nlpAnalysisService.processAnalysisResponse(data);
        handleAnalysisUpdate({
          type: 'add',
          target: 'arc',
          id: updatedAnalysis.arcs?.[0]?.id || '',
          data: updatedAnalysis.arcs?.[0],
          timestamp: Date.now(),
        });
        setAnalyzing(false);
      } else {
        handleAnalysisUpdate(data);
      }
    },
  });

  useEffect(() => {
    onAnalysisUpdate?.(analysis);
  }, [analysis, onAnalysisUpdate]);

  const handleAnalysisUpdate = useCallback((update: AnalysisUpdate) => {
    setAnalysis(prev => {
      const newAnalysis = { ...prev };

      switch (update.target) {
        case 'arc':
          if (update.type === 'add' || update.type === 'update') {
            const arcIndex = newAnalysis.arcs.findIndex(
              a => a.id === update.id
            );
            if (arcIndex >= 0) {
              newAnalysis.arcs[arcIndex] = update.data;
            } else {
              newAnalysis.arcs.push(update.data);
            }
          } else if (update.type === 'delete') {
            newAnalysis.arcs = newAnalysis.arcs.filter(a => a.id !== update.id);
          }
          break;

        case 'theme':
          if (update.type === 'add' || update.type === 'update') {
            const themeIndex = newAnalysis.globalThemes.findIndex(
              t => t.id === update.id
            );
            if (themeIndex >= 0) {
              newAnalysis.globalThemes[themeIndex] = update.data;
            } else {
              newAnalysis.globalThemes.push(update.data);
            }
          } else if (update.type === 'delete') {
            newAnalysis.globalThemes = newAnalysis.globalThemes.filter(
              t => t.id !== update.id
            );
          }
          break;

        case 'conflict':
          if (update.type === 'add' || update.type === 'update') {
            newAnalysis.arcs = newAnalysis.arcs.map(arc => ({
              ...arc,
              conflicts: arc.conflicts.some(c => c.id === update.id)
                ? arc.conflicts.map(c => (c.id === update.id ? update.data : c))
                : arc.conflicts,
            }));
          } else if (update.type === 'delete') {
            newAnalysis.arcs = newAnalysis.arcs.map(arc => ({
              ...arc,
              conflicts: arc.conflicts.filter(c => c.id !== update.id),
            }));
          }
          break;

        case 'story_point':
          if (update.type === 'add' || update.type === 'update') {
            newAnalysis.arcs = newAnalysis.arcs.map(arc => ({
              ...arc,
              storyPoints: arc.storyPoints.some(p => p.id === update.id)
                ? arc.storyPoints.map(p =>
                    p.id === update.id ? update.data : p
                  )
                : arc.storyPoints,
            }));
          } else if (update.type === 'delete') {
            newAnalysis.arcs = newAnalysis.arcs.map(arc => ({
              ...arc,
              storyPoints: arc.storyPoints.filter(p => p.id !== update.id),
            }));
          }
          break;
      }

      newAnalysis.lastUpdated = update.timestamp;
      return newAnalysis;
    });
  }, []);

  const handleArcSave = useCallback(
    (arc: NarrativeArc) => {
      const update: AnalysisUpdate = {
        type: selectedArc ? 'update' : 'add',
        target: 'arc',
        id: arc.id,
        data: arc,
        timestamp: Date.now(),
      };
      sendMessage(update);
      setSelectedArc(undefined);
    },
    [selectedArc, sendMessage]
  );

  const handleThemeSave = useCallback(
    (theme: Theme) => {
      const update: AnalysisUpdate = {
        type: selectedTheme ? 'update' : 'add',
        target: 'theme',
        id: theme.id,
        data: theme,
        timestamp: Date.now(),
      };
      sendMessage(update);
      setSelectedTheme(undefined);
    },
    [selectedTheme, sendMessage]
  );

  const handleConflictSave = useCallback(
    (conflict: Conflict) => {
      const update: AnalysisUpdate = {
        type: selectedConflict ? 'update' : 'add',
        target: 'conflict',
        id: conflict.id,
        data: conflict,
        timestamp: Date.now(),
      };
      sendMessage(update);
      setSelectedConflict(undefined);
    },
    [selectedConflict, sendMessage]
  );

  const handleNodeSelect = useCallback(
    (nodeId: string) => {
      analysis.arcs.forEach(arc => {
        const point = arc.storyPoints.find(p => p.id === nodeId);
        if (point) {
          setSelectedArc(arc);
          setSelectedTab(1); // Switch to the Arc Editor tab
        }
      });
    },
    [analysis]
  );

  const handleAnalyzeText = useCallback(async (text: string) => {
    try {
      setAnalyzing(true);
      await nlpAnalysisService.analyzeText(text);
    } catch (error) {
      console.error('Failed to analyze text:', error);
      setAnalyzing(false);
    }
  }, []);

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <Paper sx={{ borderRadius: 1, overflow: 'hidden' }}>
        <Box
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Tabs
            value={selectedTab}
            onChange={(_, newValue) => setSelectedTab(newValue)}
            aria-label="Throughline analysis tabs"
          >
            <Tab label="Visualization" />
            <Tab label="Story Arcs" />
            <Tab label="Themes" />
            <Tab label="Conflicts" />
          </Tabs>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {analyzing && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <span>Analyzing...</span>
              </Box>
            )}
            <Button
              variant="contained"
              onClick={() =>
                handleAnalyzeText(window.getSelection()?.toString() || '')
              }
              disabled={analyzing || !connected}
            >
              Analyze Selected Text
            </Button>
          </Box>
        </Box>

        <TabPanel value={selectedTab} index={0}>
          <ThroughlineVisualization
            analysis={analysis}
            options={visualizationOptions}
            onNodeSelect={handleNodeSelect}
            readOnly={!connected}
          />
        </TabPanel>

        <TabPanel value={selectedTab} index={1}>
          <StoryArcEditor
            arc={selectedArc}
            availableThemes={analysis.globalThemes}
            availableCharacters={availableCharacters}
            onSave={handleArcSave}
            onCancel={() => setSelectedArc(undefined)}
          />
        </TabPanel>

        <TabPanel value={selectedTab} index={2}>
          <ThemeEditor
            theme={selectedTheme}
            availableThemes={analysis.globalThemes}
            onSave={handleThemeSave}
            onCancel={() => setSelectedTheme(undefined)}
          />
        </TabPanel>

        <TabPanel value={selectedTab} index={3}>
          <ConflictEditor
            conflict={selectedConflict}
            availableThemes={analysis.globalThemes}
            availableCharacters={availableCharacters}
            onSave={handleConflictSave}
            onCancel={() => setSelectedConflict(undefined)}
          />
        </TabPanel>
      </Paper>
    </Box>
  );
};
