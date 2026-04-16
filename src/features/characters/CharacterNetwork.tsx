import React, { useCallback, useEffect, useState } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import type { GraphData, GraphLink, GraphNode } from '../types/networkTypes';
import styles from './CharacterNetwork.module.scss';

interface CharacterNetworkProps {
  data: GraphData;
  onNodeClick?: (node: GraphNode) => void;
  onLinkClick?: (link: GraphLink) => void;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  data,
  onNodeClick,
  onLinkClick,
}) => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [graphData, setGraphData] = useState<GraphData>(data);

  useEffect(() => {
    setGraphData(_prev => ({
      nodes: data.nodes.map(node => ({
        ...node,
        color: node === selectedNode ? '#ff5722' : node.color || '#007bff',
      })),
      links: data.links,
    }));
  }, [data, selectedNode]);

  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      setSelectedNode(prev => (prev?.id === node.id ? null : node));
      onNodeClick?.(node);
    },
    [onNodeClick]
  );

  return (
    <div className={styles.characterNetworkContainer}>
      <ForceGraph2D
        graphData={graphData}
        nodeLabel="name"
        nodeAutoColorBy="group"
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.name;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = node.color || '#007bff';
          ctx.beginPath();

          const x = node.x ?? 0;
          const y = node.y ?? 0;

          ctx.arc(x, y, 5, 0, 2 * Math.PI, false);
          ctx.fill();
          ctx.fillStyle = '#000';
          ctx.fillText(label, x, y + 10);
        }}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.01}
        linkDirectionalArrowLength={3.5}
        linkDirectionalArrowRelPos={1}
        linkCurvature={0.25}
        onNodeClick={handleNodeClick}
        onLinkClick={onLinkClick}
        width={800}
        height={600}
        cooldownTicks={100}
        d3VelocityDecay={0.3}
        warmupTicks={10}
      />
    </div>
  );
};
