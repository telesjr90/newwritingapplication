import { Box, useTheme } from '@mui/material';
import React, { useCallback, useRef } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { CharacterLink, CharacterNode } from '@/features/analysis/components/Visualizations/types/analysis';

interface ForceGraphNode extends CharacterNode {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

interface CharacterNetworkProps {
  nodes: CharacterNode[];
  links: CharacterLink[];
  width?: number;
  height?: number;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  nodes,
  links,
  width = 800,
  height = 600,
}) => {
  const theme = useTheme();
  const graphRef = useRef<any>();

  const handleNodeClick = useCallback((node: ForceGraphNode) => {
    if (node.x !== undefined && node.y !== undefined) {
      const distance = 100;
      const distRatio = 1 + distance / Math.hypot(node.x, node.y);

      if (graphRef.current) {
        graphRef.current.centerAt(node.x, node.y, 1000);
        graphRef.current.zoom(2.5, 1000);
      }
    }
  }, []);

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minHeight: height,
        backgroundColor: theme.palette.background.paper,
        borderRadius: 1,
        overflow: 'hidden',
      }}
    >
      <ForceGraph2D
        ref={graphRef}
        graphData={{ nodes, links }}
        nodeLabel="name"
        nodeColor={(node: ForceGraphNode) =>
          theme.palette[node.group as keyof typeof theme.palette]?.main || theme.palette.primary.main
        }
        nodeRelSize={6}
        linkColor={() => theme.palette.text.secondary}
        linkWidth={2}
        linkDirectionalParticles={2}
        linkDirectionalParticleWidth={2}
        onNodeClick={handleNodeClick}
        width={width}
        height={height}
      />
    </Box>
  );
};
