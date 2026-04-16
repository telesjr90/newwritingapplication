/**
 * VisualizationDashboard - A component that integrates the TypeScript-based visualization components
 * for story analysis visualizations based on the migration guide and practical example.
 */
import { NetworkGraph, SmartTabPanel } from '@/design-system/molecules/Visualization';
import { dramaticaApi } from '@/services/api/dramaticaApi';
import {
  type BeliefNode,
  type CharacterNode,
  type Edge,
  type GraphData,
  type Node,
  type ThemeNode,
} from '@/types/visualization';
import { Alert, Box, CircularProgress, Paper, Tab, Tabs, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

interface VisualizationDashboardProps {
  analysisId?: string;
  title?: string;
  className?: string;
}

/**
 * VisualizationDashboard component for displaying analysis visualizations
 * in a tabbed interface with proper TypeScript typing
 */
export const VisualizationDashboard: React.FC<VisualizationDashboardProps> = ({
  analysisId = '',
  title = 'Story Analysis',
  className,
}) => {
  // State management for the dashboard
  const [activeTab, setActiveTab] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<any>(null);

  // Fetch data when the analysis ID changes
  useEffect(() => {
    if (!analysisId) return;

    const fetchAnalysisData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await dramaticaApi.getAnalysisResults(analysisId);
        setAnalysisData(result);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch analysis data';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysisData();
  }, [analysisId]);

  // Transform data for character network visualization
  const characterNetworkData = useMemo((): GraphData | null => {
    if (!analysisData?.characters) return null;

    // Transform characters to nodes with proper typing
    const nodes: CharacterNode[] = analysisData.characters.map((char: any) => ({
      id: char.id,
      label: char.name,
      type: 'character',
      data: {
        mentions: char.mentions || 0,
        type: char.type || 'character',
        traits: char.traits || [],
        relationships:
          char.relationships?.map((rel: any) => ({
            target: rel.targetId,
            type: rel.type,
            strength: rel.strength * 100,
          })) || [],
        arc: char.arc,
        sentiment: char.sentiment,
      },
    }));

    // Transform relationships to edges
    const links: Edge[] = analysisData.characters.flatMap((char: any) =>
      (char.relationships || []).map((rel: any) => ({
        source: char.id,
        target: rel.targetId,
        label: rel.type,
        type: rel.type,
        value: rel.strength,
      }))
    );

    return { nodes, links };
  }, [analysisData]);

  // Transform data for theme network visualization
  const themeNetworkData = useMemo((): GraphData | null => {
    if (!analysisData?.themes) return null;

    // Transform themes to nodes with proper typing
    const nodes: ThemeNode[] = analysisData.themes.map((theme: any) => ({
      id: theme.id,
      label: theme.name,
      type: 'theme',
      data: {
        strength: theme.strength * 100,
        occurrences: theme.occurrences || 0,
        relatedCharacters: theme.relatedCharacterIds || [],
        examples: (theme.examples || []).map((ex: any) => ({
          text: ex.text,
          context: ex.context,
          sentiment: ex.sentiment,
        })),
        progression: theme.progression || [],
      },
    }));

    // Create edges between themes and characters
    const links: Edge[] = analysisData.themes.flatMap((theme: any) =>
      (theme.relatedCharacterIds || []).map((charId: string) => ({
        source: theme.id,
        target: charId,
        label: 'related',
        type: 'theme-character',
        value: 0.5,
      }))
    );

    // Add character nodes that are related to themes
    const characterIds = new Set(
      analysisData.themes.flatMap((t: any) => t.relatedCharacterIds || [])
    );
    const relatedCharNodes: Node[] = (analysisData.characters || [])
      .filter((char: any) => characterIds.has(char.id))
      .map((char: any) => ({
        id: char.id,
        label: char.name,
        type: 'character',
        data: {
          mentions: char.mentions || 0,
          type: char.type || 'character',
        },
      }));

    return {
      nodes: [...nodes, ...relatedCharNodes],
      links,
    };
  }, [analysisData]);

  // Transform data for belief network visualization
  const beliefNetworkData = useMemo((): GraphData | null => {
    if (!analysisData?.beliefs) return null;

    // Transform beliefs to nodes with proper typing
    const nodes: BeliefNode[] = analysisData.beliefs.map((belief: any) => ({
      id: belief.id,
      label: belief.name,
      type: 'belief',
      data: {
        evidence: belief.evidence || [],
        strength: belief.strength * 100,
        impact: belief.impact * 100,
        connections: (belief.connections || []).map((conn: any) => ({
          target: conn.targetId,
          type: conn.type,
          strength: conn.strength * 100,
        })),
      },
    }));

    // Transform connections to edges
    const links: Edge[] = analysisData.beliefs.flatMap((belief: any) =>
      (belief.connections || []).map((conn: any) => ({
        source: belief.id,
        target: conn.targetId,
        label: conn.type,
        type: conn.type,
        value: conn.strength,
      }))
    );

    return { nodes, links };
  }, [analysisData]);

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Handle node click
  const handleNodeClick = (node: Node, event: MouseEvent) => {
    console.log('Node clicked:', node);
    // In a real implementation, you might show a detail panel or trigger other actions
  };

  // Handle edge click
  const handleEdgeClick = (edge: Edge, event: MouseEvent) => {
    console.log('Edge clicked:', edge);
    // In a real implementation, you might show relationship details
  };

  return (
    <Box className={className} sx={{ width: '100%', height: '100%' }}>
      {/* Title and description */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h2">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Interactive visualizations of story analysis data including character networks, themes,
          and belief systems.
        </Typography>
      </Box>

      {/* Loading state */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Loading visualizations...
          </Typography>
        </Box>
      )}

      {/* Error state */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} aria-live="assertive">
          {error}
        </Alert>
      )}

      {/* Visualizations */}
      {!loading && !error && analysisData && (
        <Paper sx={{ mb: 3 }}>
          {/* Tabs for switching between visualizations */}
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="Visualization tabs">
            <Tab
              label="Character Network"
              id="visualization-tab-0"
              aria-controls="visualization-tabpanel-0"
            />
            <Tab
              label="Theme Network"
              id="visualization-tab-1"
              aria-controls="visualization-tabpanel-1"
            />
            <Tab
              label="Belief System"
              id="visualization-tab-2"
              aria-controls="visualization-tabpanel-2"
            />
          </Tabs>

          {/* Tab panels containing the visualizations */}
          <Box sx={{ height: 600, p: 2 }}>
            {/* Character Network Tab */}
            <SmartTabPanel value={activeTab} index={0}>
              <Typography variant="h6" gutterBottom id="character-network-title">
                Character Network
              </Typography>
              <Typography variant="body2" paragraph id="character-network-description">
                This visualization shows relationships between characters in the story. Larger nodes
                represent more significant characters.
              </Typography>

              {characterNetworkData && (
                <NetworkGraph
                  nodes={characterNetworkData.nodes}
                  edges={characterNetworkData.links}
                  type="character"
                  width={1100}
                  height={500}
                  onNodeClick={handleNodeClick}
                  onEdgeClick={handleEdgeClick}
                  aria-labelledby="character-network-title"
                  aria-describedby="character-network-description"
                />
              )}
            </SmartTabPanel>

            {/* Theme Network Tab */}
            <SmartTabPanel value={activeTab} index={1}>
              <Typography variant="h6" gutterBottom id="theme-network-title">
                Theme Network
              </Typography>
              <Typography variant="body2" paragraph id="theme-network-description">
                This visualization shows the major themes in the story and their connections to
                characters. The size of each theme node indicates its importance in the narrative.
              </Typography>

              {themeNetworkData && (
                <NetworkGraph
                  nodes={themeNetworkData.nodes}
                  edges={themeNetworkData.links}
                  type="theme"
                  width={1100}
                  height={500}
                  onNodeClick={handleNodeClick}
                  onEdgeClick={handleEdgeClick}
                  aria-labelledby="theme-network-title"
                  aria-describedby="theme-network-description"
                />
              )}
            </SmartTabPanel>

            {/* Belief System Tab */}
            <SmartTabPanel value={activeTab} index={2}>
              <Typography variant="h6" gutterBottom id="belief-network-title">
                Belief System
              </Typography>
              <Typography variant="body2" paragraph id="belief-network-description">
                This visualization shows the belief system underlying the story. Connections between
                beliefs show how they support or challenge each other.
              </Typography>

              {beliefNetworkData && (
                <NetworkGraph
                  nodes={beliefNetworkData.nodes}
                  edges={beliefNetworkData.links}
                  type="belief"
                  width={1100}
                  height={500}
                  onNodeClick={handleNodeClick}
                  onEdgeClick={handleEdgeClick}
                  aria-labelledby="belief-network-title"
                  aria-describedby="belief-network-description"
                />
              )}
            </SmartTabPanel>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default VisualizationDashboard;
