import { useTheme } from '@mui/material/styles';
import { debounce } from 'lodash';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DataSet, Network, Options } from 'vis-network';
import {
  CharacterRelationshipAnalysis,
  EditOperation,
  InteractionState,
  RelationType,
  VisualizationOptions,
} from '@/components/muse/types/characterRelationships';

interface CharacterRelationshipGraphProps {
  analysis: CharacterRelationshipAnalysis;
  options?: Partial<VisualizationOptions>;
  onNodeSelect?: (characterId: string) => void;
  onEdgeSelect?: (relationshipId: string) => void;
  onGraphUpdate?: (positions: {
    [key: string]: { x: number; y: number };
  }) => void;
  onEdit?: (operation: EditOperation) => void;
  readOnly?: boolean;
}

const defaultOptions: VisualizationOptions = {
  layout: 'force',
  grouping: true,
  labels: true,
  arrows: true,
  physics: true,
  theme: 'light',
};

export const CharacterRelationshipGraph: React.FC<
  CharacterRelationshipGraphProps
> = ({
  analysis,
  options = {},
  onNodeSelect,
  onEdgeSelect,
  onGraphUpdate,
  onEdit,
  readOnly = false,
}) => {
  const graphRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);
  const theme = useTheme();
  const [interactionState, setInteractionState] = useState<InteractionState>({
    zoom: 1,
    pan: { x: 0, y: 0 },
  });

  const visualOptions = { ...defaultOptions, ...options };

  // Convert characters and relationships to vis-network format
  const getNetworkData = useCallback(() => {
    const nodes = new DataSet(
      analysis.characters.map(char => ({
        id: char.id,
        label: char.name,
        title: char.description,
        shape: 'circularImage',
        image: char.attributes.get('avatar') || '/default-avatar.png',
        size: 30,
        font: {
          size: 14,
          color: theme.palette.text.primary,
        },
        color: {
          background: theme.palette.background.paper,
          border: theme.palette.primary.main,
          highlight: {
            background: theme.palette.primary.light,
            border: theme.palette.primary.dark,
          },
        },
      }))
    );

    const edges = new DataSet(
      analysis.relationships.map(rel => ({
        id: rel.id,
        from: rel.sourceId,
        to: rel.targetId,
        label: rel.type,
        width: Math.max(1, rel.strength * 5),
        arrows: visualOptions.arrows ? 'to' : undefined,
        color: {
          color: getRelationshipColor(rel.type),
          highlight: theme.palette.primary.main,
        },
        font: {
          size: 12,
          color: theme.palette.text.secondary,
          strokeWidth: 2,
          strokeColor: theme.palette.background.paper,
        },
      }))
    );

    return { nodes, edges };
  }, [analysis, theme, visualOptions.arrows]);

  const getNetworkOptions = useCallback(
    (): Options => ({
      nodes: {
        borderWidth: 2,
        shadow: true,
      },
      edges: {
        smooth: {
          type: 'continuous',
        },
        shadow: true,
      },
      physics: visualOptions.physics
        ? {
            barnesHut: {
              gravitationalConstant: -2000,
              centralGravity: 0.3,
              springLength: 200,
            },
          }
        : false,
      interaction: {
        dragNodes: !readOnly,
        dragView: true,
        hideEdgesOnDrag: true,
        hideNodesOnDrag: false,
        keyboard: true,
        multiselect: true,
        navigationButtons: true,
        selectable: true,
        selectConnectedEdges: true,
        tooltipDelay: 300,
        zoomView: true,
      },
      layout: {
        improvedLayout: true,
        hierarchical:
          visualOptions.layout === 'hierarchical'
            ? {
                direction: 'UD',
                sortMethod: 'directed',
                nodeSpacing: 150,
              }
            : false,
      },
      groups: visualOptions.grouping
        ? {
            friend: { color: theme.palette.success.light },
            enemy: { color: theme.palette.error.light },
            family: { color: theme.palette.info.light },
            mentor: { color: theme.palette.warning.light },
          }
        : undefined,
    }),
    [theme, visualOptions, readOnly]
  );

  // Initialize network
  useEffect(() => {
    if (!graphRef.current) {return;}

    const { nodes, edges } = getNetworkData();
    const options = getNetworkOptions();

    networkRef.current = new Network(
      graphRef.current,
      { nodes, edges },
      options
    );

    // Event listeners
    networkRef.current.on('selectNode', params => {
      const nodeId = params.nodes[0];
      setInteractionState(prev => ({ ...prev, selectedNode: nodeId }));
      onNodeSelect?.(nodeId);
    });

    networkRef.current.on('selectEdge', params => {
      const edgeId = params.edges[0];
      setInteractionState(prev => ({ ...prev, selectedEdge: edgeId }));
      onEdgeSelect?.(edgeId);
    });

    const debouncedPositionUpdate = debounce(positions => {
      onGraphUpdate?.(positions);
    }, 500);

    networkRef.current.on('dragEnd', params => {
      if (!readOnly && params.nodes.length > 0) {
        const positions = networkRef.current!.getPositions(params.nodes);
        debouncedPositionUpdate(positions);
      }
    });

    return () => {
      networkRef.current?.destroy();
      networkRef.current = null;
    };
  }, [
    analysis,
    getNetworkData,
    getNetworkOptions,
    onNodeSelect,
    onEdgeSelect,
    onGraphUpdate,
    readOnly,
  ]);

  // Update network on theme/options change
  useEffect(() => {
    if (!networkRef.current) {return;}

    const options = getNetworkOptions();
    networkRef.current.setOptions(options);
  }, [theme, visualOptions, getNetworkOptions]);

  // ARIA accessibility
  const getAriaLabel = () => {
    const { characters, relationships } = analysis;
    return `Character relationship graph with ${characters.length} characters and ${relationships.length} relationships. Use arrow keys to navigate between nodes.`;
  };

  const getRelationshipColor = (type: RelationType): string => {
    switch (type) {
      case RelationType.Friend:
        return theme.palette.success.main;
      case RelationType.Enemy:
        return theme.palette.error.main;
      case RelationType.Family:
        return theme.palette.info.main;
      case RelationType.Mentor:
        return theme.palette.warning.main;
      default:
        return theme.palette.grey[500];
    }
  };

  return (
    <div
      ref={graphRef}
      style={{ width: '100%', height: '100%', minHeight: '500px' }}
      role="application"
      aria-label={getAriaLabel()}
      tabIndex={0}
    />
  );
};

export default CharacterRelationshipGraph;
