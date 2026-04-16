import {
  Throughline,
  ThroughlineAnalysis,
  ThroughlinePoint,
  VisualizationOptions,
} from '@/types/throughline';
import { Box } from '@mui/material';
import React, { useMemo } from 'react';
import { ThroughlineConnections } from './ThroughlineConnections';
import { ThroughlineTimeline } from './ThroughlineTimeline';

interface ThroughlineVisualizationProps {
  analysis: ThroughlineAnalysis;
  options?: VisualizationOptions;
  onNodeSelect?: (nodeId: string) => void;
}

export const ThroughlineVisualization: React.FC<ThroughlineVisualizationProps> = ({
  analysis,
  options,
  onNodeSelect,
}) => {
  const throughlines = useMemo((): Throughline[] => {
    return analysis.arcs.map(arc => ({
      id: arc.id,
      type: 'main',
      title: arc.title,
      description: arc.description,
      points: arc.storyPoints.map(
        (point): ThroughlinePoint => ({
          id: point.id,
          title: point.title,
          description: point.description,
          position: point.timestamp / 100, // Normalize to 0-1
          type: 'main',
          connections: point.themes.map(t => t.themeId),
          characters: point.characters,
        })
      ),
      characters: arc.characters,
    }));
  }, [analysis.arcs]);

  const connections = useMemo(() => {
    return analysis.arcs.flatMap(arc =>
      arc.storyPoints.flatMap(point =>
        point.themes.map(theme => ({
          source: point.id,
          target: [theme.themeId],
          type: ['theme'],
        }))
      )
    );
  }, [analysis.arcs]);

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <ThroughlineConnections
          throughlines={throughlines}
          connections={connections}
          onThroughlineClick={onNodeSelect}
        />
      </Box>
      <Box sx={{ height: '200px', mt: 2 }}>
        <ThroughlineTimeline
          throughlines={throughlines}
          connections={connections}
          onThroughlineClick={onNodeSelect}
        />
      </Box>
    </Box>
  );
};
