import React, { useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Network, Options } from 'vis-network';

export interface Character {
  id: string;
  name: string;
  role: string;
  importance: number;
}

export interface Relationship {
  from: string;
  to: string;
  type: string;
  strength: number;
}

interface RelationshipChartProps {
  characters: Character[];
  relationships: Relationship[];
  height?: number;
  className?: string;
  onNodeClick?: (characterId: string) => void;
}

export const RelationshipChart: React.FC<RelationshipChartProps> = ({
  characters,
  relationships,
  height = 500,
  className,
  onNodeClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);

  useEffect(() => {
    if (!containerRef.current) {return;}

    // Create nodes from characters
    const nodes = new DataSet(
      characters.map(char => ({
        id: char.id,
        label: char.name,
        title: `${char.name}\n${char.role}`,
        value: char.importance,
        shape: 'dot',
        size: 10 + char.importance * 5,
      }))
    );

    // Create edges from relationships
    const edges = new DataSet(
      relationships.map(rel => ({
        from: rel.from,
        to: rel.to,
        label: rel.type,
        width: rel.strength,
        arrows: {
          to: {
            enabled: true,
            scaleFactor: 0.5,
          },
        },
        color: {
          color: '#848484',
          highlight: '#3498db',
        },
      }))
    );

    const options: Options = {
      nodes: {
        font: {
          size: 14,
          face: 'Arial',
        },
        color: {
          background: '#97C2FC',
          border: '#2B7CE9',
          highlight: {
            background: '#D2E5FF',
            border: '#2B7CE9',
          },
        },
      },
      edges: {
        font: {
          size: 12,
          align: 'middle',
        },
        smooth: {
          type: 'continuous',
        },
      },
      physics: {
        stabilization: {
          iterations: 100,
        },
        barnesHut: {
          gravitationalConstant: -2000,
          springConstant: 0.04,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
      },
    };

    // Create network
    networkRef.current = new Network(
      containerRef.current,
      { nodes, edges },
      options
    );

    // Add click handler
    if (onNodeClick) {
      networkRef.current.on('click', params => {
        if (params.nodes.length > 0) {
          onNodeClick(params.nodes[0]);
        }
      });
    }

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [characters, relationships, onNodeClick]);

  return (
    <div
      ref={containerRef}
      className={`relationship-chart ${className || ''}`}
      style={{
        height,
        width: '100%',
        border: '1px solid #ddd',
        borderRadius: '4px',
      }}
    />
  );
};

RelationshipChart.displayName = 'RelationshipChart';
