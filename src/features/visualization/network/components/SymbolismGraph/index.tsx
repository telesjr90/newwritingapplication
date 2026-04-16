import React, { useEffect, useRef } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { SymbolismGraphProps } from '../../types';
import styles from './styles.module.scss';

export const SymbolismGraph: React.FC<SymbolismGraphProps> = ({
  data,
  onSymbolClick,
  width = 800,
  height = 600,
}) => {
  const graphRef = useRef<any>();
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (graphRef.current) {
      // Configure force simulation
      graphRef.current.d3Force('charge').strength(-400).distanceMax(300);

      graphRef.current.d3Force('link').distance(100).strength(0.2);

      // Zoom to fit after graph stabilizes
      graphRef.current.zoomToFit(400, 50);
    }
  }, [data]);

  const getNodeColor = (node: any) => {
    switch (node.type) {
      case 'symbol':
        return '#4299e1';
      case 'motif':
        return '#48bb78';
      case 'archetype':
        return '#ed8936';
      case 'theme':
        return '#805ad5';
      default:
        return '#a0aec0';
    }
  };

  const getLinkColor = (link: any) => {
    switch (link.type) {
      case 'represents':
        return '#4299e1';
      case 'reinforces':
        return '#48bb78';
      case 'contrasts':
        return '#ed8936';
      case 'transforms':
        return '#805ad5';
      default:
        return '#cbd5e0';
    }
  };

  const handleNodeClick = (node: any) => {
    onSymbolClick?.(node.id);
  };

  const handleNodeHover = (node: any, position: { x: number; y: number } | null) => {
    const tooltip = tooltipRef.current;
    if (!tooltip) {
      return;
    }

    if (node && position) {
      tooltip.style.left = `${position.x + 10}px`;
      tooltip.style.top = `${position.y - 28}px`;
      tooltip.style.opacity = '0.9';
      tooltip.innerHTML = `
        <strong>${node.label}</strong><br/>
        Type: ${node.type}<br/>
        ${node.strength ? `Strength: ${(node.strength * 100).toFixed(1)}%` : ''}
        ${node.description ? `<br/>${node.description}` : ''}
      `;
    } else {
      tooltip.style.opacity = '0';
    }
  };

  return (
    <div className={styles.container}>
      <ForceGraph2D
        ref={graphRef}
        graphData={data}
        width={width}
        height={height}
        nodeId="id"
        nodeLabel="label"
        nodeColor={getNodeColor}
        nodeRelSize={8}
        linkColor={getLinkColor}
        linkWidth={link => (link as any).strength * 3}
        linkDirectionalParticles={3}
        linkDirectionalParticleWidth={2}
        onNodeClick={(node, event) => handleNodeClick(node)}
        onNodeHover={(node, position) =>
          handleNodeHover(node, position ? { x: event.pageX, y: event.pageY } : null)
        }
        cooldownTicks={100}
        d3VelocityDecay={0.3}
      />
      <div ref={tooltipRef} className={styles.tooltip} />
    </div>
  );
};
