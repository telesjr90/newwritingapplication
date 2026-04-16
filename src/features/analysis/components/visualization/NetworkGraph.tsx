import React, { useEffect, useRef, useState } from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import { styled } from '@mui/material/styles';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import { Network, DataSet, Node, Edge, Options } from 'vis-network/standalone';

interface NetworkGraphProps {
  nodes: DataSet<Node>;
  edges: DataSet<Edge>;
  options?: Options;
  onSelect?: (nodeIds: string[], edgeIds: string[]) => void;
  onStabilized?: () => void;
  height?: string | number;
}

const GraphContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: '100%',
  height: '100%',
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  overflow: 'hidden'
}));

const Controls = styled(Box)(({ theme }) => ({
  position: 'absolute',
  bottom: theme.spacing(2),
  right: theme.spacing(2),
  zIndex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  backgroundColor: theme.palette.background.paper,
  padding: theme.spacing(1),
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[2]
}));

const defaultOptions: Options = {
  nodes: {
    shape: 'dot',
    size: 16,
    font: {
      size: 12,
      color: '#ffffff'
    },
    borderWidth: 2,
    shadow: true
  },
  edges: {
    width: 2,
    shadow: true,
    smooth: {
      type: 'continuous'
    }
  },
  physics: {
    enabled: true,
    barnesHut: {
      gravitationalConstant: -2000,
      centralGravity: 0.3,
      springLength: 95,
      springConstant: 0.04,
      damping: 0.09
    },
    stabilization: {
      enabled: true,
      iterations: 1000,
      updateInterval: 100
    }
  },
  interaction: {
    hover: true,
    tooltipDelay: 200,
    hideEdgesOnDrag: true,
    hideEdgesOnZoom: true
  }
};

export const NetworkGraph: React.FC<NetworkGraphProps> = ({
  nodes,
  edges,
  options = {},
  onSelect,
  onStabilized,
  height = '600px'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);
  const [isStabilized, setIsStabilized] = useState(false);

  useEffect(() => {
    if (!containerRef.current) {return;}

    const mergedOptions: Options = {
      ...defaultOptions,
      ...options,
      physics: {
        ...defaultOptions.physics,
        ...options.physics
      }
    };

    networkRef.current = new Network(
      containerRef.current,
      { nodes, edges },
      mergedOptions
    );

    // Event listeners
    networkRef.current.on('stabilized', () => {
      setIsStabilized(true);
      onStabilized?.();
    });

    if (onSelect) {
      networkRef.current.on('select', (params: { nodes: string[]; edges: string[] }) => {
        onSelect(
          params.nodes,
          params.edges
        );
      });
    }

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [nodes, edges, options, onSelect, onStabilized]);

  const handleZoomIn = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale() * 1.2;
      networkRef.current.moveTo({ scale });
    }
  };

  const handleZoomOut = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale() / 1.2;
      networkRef.current.moveTo({ scale });
    }
  };

  const handleCenter = () => {
    if (networkRef.current) {
      networkRef.current.fit({
        animation: {
          duration: 1000,
          easingFunction: 'easeInOutQuad'
        }
      });
    }
  };

  return (
    <GraphContainer sx={{ height }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <Controls>
        <Tooltip title="Zoom In" placement="left">
          <IconButton onClick={handleZoomIn} size="small">
            <ZoomInIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Zoom Out" placement="left">
          <IconButton onClick={handleZoomOut} size="small">
            <ZoomOutIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Center Graph" placement="left">
          <IconButton onClick={handleCenter} size="small">
            <CenterFocusStrongIcon />
          </IconButton>
        </Tooltip>
      </Controls>
    </GraphContainer>
  );
}; 