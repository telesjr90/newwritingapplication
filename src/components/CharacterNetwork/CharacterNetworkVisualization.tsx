import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import { Box, IconButton, Paper, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import type { GraphData, GraphLink, GraphNode } from 'src/types/analysis';

interface CharacterNetworkVisualizationProps {
  data: GraphData;
  onNodeClick?: (node: GraphNode) => void;
  onLinkClick?: (link: GraphLink) => void;
  width?: number;
  height?: number;
}

export const CharacterNetworkVisualization: React.FC<CharacterNetworkVisualizationProps> = ({
  data,
  onNodeClick,
  onLinkClick,
  width = 800,
  height = 600,
}) => {
  const theme = useTheme();
  const graphRef = useRef<any>();
  const [zoom, setZoom] = useState(1);
  const [highlightNodes, setHighlightNodes] = useState(new Set());
  const [highlightLinks, setHighlightLinks] = useState(new Set());
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // Memoize node colors and sizes
  const nodeColors = useMemo(
    () => ({
      character: theme.palette.primary.main,
      protagonist: theme.palette.success.main,
      antagonist: theme.palette.error.main,
      supporting: theme.palette.info.main,
    }),
    [theme]
  );

  const getNodeSize = useCallback(
    (node: GraphNode) => {
      const baseSize = 6;
      const connections = data.links.filter(
        link => link.source === node.id || link.target === node.id
      ).length;
      return baseSize + Math.sqrt(connections) * 2;
    },
    [data.links]
  );

  // Handle node hover effects
  const handleNodeHover = useCallback(
    (node: GraphNode | null) => {
      if (!node) {
        setHighlightNodes(new Set());
        setHighlightLinks(new Set());
        return;
      }

      const connectedNodes = new Set([node.id]);
      const connectedLinks = new Set();

      data.links.forEach(link => {
        if (link.source === node.id || link.target === node.id) {
          connectedNodes.add(link.source as string);
          connectedNodes.add(link.target as string);
          connectedLinks.add(link);
        }
      });

      setHighlightNodes(connectedNodes);
      setHighlightLinks(connectedLinks);
    },
    [data.links]
  );

  // Handle node click
  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      setSelectedNode(node);
      onNodeClick?.(node);
    },
    [onNodeClick]
  );

  // Zoom controls
  const handleZoomIn = () => {
    graphRef.current?.zoom(zoom * 1.2);
    setZoom(z => z * 1.2);
  };

  const handleZoomOut = () => {
    graphRef.current?.zoom(zoom / 1.2);
    setZoom(z => z / 1.2);
  };

  const handleCenterView = () => {
    graphRef.current?.centerAt(0, 0, 1000);
    graphRef.current?.zoom(1, 1000);
    setZoom(1);
  };

  // Custom node painting
  const paintNode = useCallback(
    (node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const size = getNodeSize(node);
      const isHighlighted = highlightNodes.has(node.id);
      const isSelected = selectedNode?.id === node.id;

      ctx.beginPath();
      ctx.arc(node.x!, node.y!, size, 0, 2 * Math.PI);
      ctx.fillStyle = nodeColors[node.type as keyof typeof nodeColors] || nodeColors.character;
      ctx.fill();

      if (isHighlighted || isSelected) {
        ctx.strokeStyle = theme.palette.secondary.main;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw label
      const label = node.label;
      ctx.font = `${isHighlighted ? 'bold' : 'normal'} ${12 / globalScale}px ${
        theme.typography.fontFamily
      }`;
      ctx.fillStyle = theme.palette.text.primary;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, node.x!, node.y! + size + 4 / globalScale);
    },
    [getNodeSize, highlightNodes, selectedNode, nodeColors, theme]
  );

  // Custom link painting
  const paintLink = useCallback(
    (link: GraphLink, ctx: CanvasRenderingContext2D) => {
      const isHighlighted = highlightLinks.has(link);

      ctx.beginPath();
      ctx.moveTo(link.source.x, link.source.y);
      ctx.lineTo(link.target.x, link.target.y);
      ctx.strokeStyle = isHighlighted
        ? theme.palette.secondary.main
        : theme.palette.action.disabled;
      ctx.lineWidth = isHighlighted ? 2 : 1;
      ctx.stroke();

      // Draw relationship type if highlighted
      if (isHighlighted && link.type) {
        const midX = (link.source.x + link.target.x) / 2;
        const midY = (link.source.y + link.target.y) / 2;
        ctx.font = `12px ${theme.typography.fontFamily}`;
        ctx.fillStyle = theme.palette.text.secondary;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(link.type, midX, midY);
      }
    },
    [highlightLinks, theme]
  );

  return (
    <Paper elevation={3} sx={{ p: 2, position: 'relative' }}>
      <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}>
        <Tooltip title="Zoom In">
          <IconButton onClick={handleZoomIn} size="small">
            <ZoomInIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Zoom Out">
          <IconButton onClick={handleZoomOut} size="small">
            <ZoomOutIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Center View">
          <IconButton onClick={handleCenterView} size="small">
            <CenterFocusStrongIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <ForceGraph2D
        ref={graphRef}
        graphData={data}
        nodeCanvasObject={paintNode}
        linkCanvasObject={paintLink}
        onNodeHover={handleNodeHover}
        onNodeClick={handleNodeClick}
        onLinkClick={onLinkClick}
        width={width}
        height={height}
        cooldownTicks={100}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.005}
        d3Force="charge"
        d3VelocityDecay={0.1}
      />
    </Paper>
  );
};
