import React, { useEffect, useRef } from 'react';
import { Relationship } from '@/features/analysis/components/visualization/types/analysis';
import { ForceGraph2D } from 'react-force-graph';

interface RelationshipNetworkProps {
  relationships: Relationship[];
}

interface NetworkNode {
  id: string;
  name: string;
  val: number;
}

interface NetworkLink {
  source: string;
  target: string;
  value: number;
  type: string;
}

export const RelationshipNetwork: React.FC<RelationshipNetworkProps> = ({ relationships }) => {
  const graphRef = useRef<any>();

  const nodes: NetworkNode[] = [];
  const links: NetworkLink[] = [];
  const processedCharacters = new Set<string>();

  // Process relationships to create nodes and links
  relationships.forEach(rel => {
    if (!processedCharacters.has(rel.id)) {
      nodes.push({
        id: rel.id,
        name: `Character ${rel.id}`,
        val: 1
      });
      processedCharacters.add(rel.id);
    }

    if (!processedCharacters.has(rel.targetCharacterId)) {
      nodes.push({
        id: rel.targetCharacterId,
        name: `Character ${rel.targetCharacterId}`,
        val: 1
      });
      processedCharacters.add(rel.targetCharacterId);
    }

    links.push({
      source: rel.id,
      target: rel.targetCharacterId,
      value: rel.strength,
      type: rel.type
    });
  });

  const graphData = {
    nodes,
    links
  };

  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.d3Force('charge').strength(-100);
      graphRef.current.d3Force('link').distance(100);
    }
  }, []);

  return (
    <div className="relationship-network">
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeLabel="name"
        nodeColor={() => 'var(--primary)'}
        linkColor={(link: NetworkLink) => {
          switch (link.type) {
            case 'family': return 'var(--success)';
            case 'friend': return 'var(--info)';
            case 'rival': return 'var(--warning)';
            case 'enemy': return 'var(--error)';
            default: return 'var(--text-secondary)';
          }
        }}
        linkWidth={(link: NetworkLink) => 2 * link.value}
        nodeCanvasObjectMode={() => 'after'}
        nodeCanvasObject={(node: NetworkNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
          const label = node.name;
          const fontSize = 12/globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'var(--text-primary)';
          ctx.fillText(label, node.x!, node.y!);
        }}
      />
    </div>
  );
}; 
