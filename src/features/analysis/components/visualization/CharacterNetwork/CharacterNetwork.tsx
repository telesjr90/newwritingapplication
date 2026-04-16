import React, { useEffect, useMemo, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Network } from 'vis-network';
import { useCharacterMapping } from '@/components/character/hooks/useCharacterMapping';
import { RelationType } from '@/components/character/types/character';

// Define color scheme for relationship types
const relationshipColors: Record<RelationType, string> = {
  friend: '#4CAF50',
  enemy: '#f44336',
  family: '#2196F3',
  colleague: '#9C27B0',
  romantic: '#E91E63',
  mentor: '#FF9800',
  rival: '#795548',
};

const networkOptions = {
  nodes: {
    shape: 'dot',
    size: 30,
    font: {
      size: 14,
      face: 'Tahoma',
    },
    borderWidth: 2,
    shadow: true,
  },
  edges: {
    width: 2,
    shadow: true,
    smooth: {
      type: 'continuous',
    },
  },
  physics: {
    stabilization: false,
    barnesHut: {
      gravitationalConstant: -80000,
      springConstant: 0.001,
      springLength: 200,
    },
  },
  interaction: {
    hover: true,
    tooltipDelay: 200,
    zoomView: true,
    dragView: true,
  },
};

interface CharacterNetworkProps {
  onCharacterSelect?: (characterId: string) => void;
  onRelationshipSelect?: (sourceId: string, targetId: string) => void;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  onCharacterSelect,
  onRelationshipSelect,
}) => {
  const networkRef = useRef<HTMLDivElement>(null);
  const networkInstanceRef = useRef<Network | null>(null);
  const { networkData, loading, error } = useCharacterMapping();

  // Create vis-network datasets
  const { nodes, edges } = useMemo(() => {
    if (!networkData) {
      return { nodes: new DataSet([]), edges: new DataSet([]) };
    }

    const nodes = new DataSet(
      networkData.nodes.map(node => ({
        ...node,
        color: {
          background: '#ffffff',
          border: '#2B7CE9',
          highlight: { background: '#D2E5FF', border: '#2B7CE9' },
          hover: { background: '#D2E5FF', border: '#2B7CE9' },
        },
      }))
    );

    const edges = new DataSet(
      networkData.edges.map(edge => ({
        ...edge,
        color: relationshipColors[edge.type as RelationType] || '#666666',
        width: Math.max(1, edge.strength * 5),
        title: `${edge.type} (Strength: ${Math.round(edge.strength * 100)}%)`,
      }))
    );

    return { nodes, edges };
  }, [networkData]);

  // Initialize network
  useEffect(() => {
    if (networkRef.current && nodes && edges) {
      const network = new Network(
        networkRef.current,
        { nodes, edges },
        networkOptions
      );

      // Event handlers
      network.on('selectNode', params => {
        if (params.nodes.length > 0 && onCharacterSelect) {
          onCharacterSelect(params.nodes[0]);
        }
      });

      network.on('selectEdge', params => {
        if (params.edges.length > 0 && onRelationshipSelect) {
          const edge = edges.get(params.edges[0]);
          if (edge) {
            onRelationshipSelect(edge.from as string, edge.to as string);
          }
        }
      });

      networkInstanceRef.current = network;

      return () => {
        network.destroy();
      };
    }
  }, [nodes, edges, onCharacterSelect, onRelationshipSelect]);

  if (loading) {
    return <div>Loading character network...</div>;
  }

  if (error) {
    return <div>Error loading character network: {error}</div>;
  }

  return (
    <div
      className="character-network-container"
      style={{ height: '100%', width: '100%' }}
    >
      <div
        ref={networkRef}
        style={{
          height: '100%',
          width: '100%',
          border: '1px solid #ddd',
          borderRadius: '4px',
          background: '#ffffff',
        }}
      />
    </div>
  );
};
