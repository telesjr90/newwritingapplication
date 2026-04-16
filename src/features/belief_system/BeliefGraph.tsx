import * as d3 from 'd3';
import React, { useEffect, useRef, useState } from 'react';
import { useResizeObserver } from '@/features/analysis/components/hooks/useResizeObserver';
import { BeliefNode, BeliefRelation } from '@/features/analysis/components/types/belief';
import styles from 'BeliefGraph.module.scss';

interface BeliefGraphProps {
  beliefs: BeliefNode[];
  relations: BeliefRelation[];
  onNodeSelect?: (node: BeliefNode) => void;
  onRelationSelect?: (relation: BeliefRelation) => void;
  viewMode?: '2d' | '3d';
  interactionMode?: 'pan' | 'select' | 'edit';
  theme?: 'light' | 'dark';
}

export const BeliefGraph: React.FC<BeliefGraphProps> = ({
  beliefs,
  relations,
  onNodeSelect,
  onRelationSelect,
  viewMode = '2d',
  interactionMode = 'pan',
  theme = 'light',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dimensions = useResizeObserver(containerRef);
  const [transform, setTransform] = useState<d3.ZoomTransform>(d3.zoomIdentity);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current || !dimensions) {return;}

    const svg = d3.select(svgRef.current);
    const { width, height } = dimensions;

    // Clear previous rendering
    svg.selectAll('*').remove();

    // Create main container group with zoom behavior
    const g = svg.append('g').attr('class', 'graph-container');

    // Setup force simulation
    const simulation = d3
      .forceSimulation(beliefs)
      .force(
        'link',
        d3
          .forceLink(relations)
          .id((d: any) => d.id)
          .distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30));

    // Create arrow markers for directed edges
    svg
      .append('defs')
      .selectAll('marker')
      .data(['end'])
      .join('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 15)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', theme === 'light' ? '#666' : '#999');

    // Create edges
    const links = g
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(relations)
      .join('line')
      .attr('stroke', theme === 'light' ? '#999' : '#666')
      .attr('stroke-width', d => Math.sqrt(d.strength || 1))
      .attr('marker-end', 'url(#arrow)')
      .on('click', (event, d) => {
        event.stopPropagation();
        onRelationSelect?.(d);
      });

    // Create nodes
    const nodes = g
      .append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(beliefs)
      .join('g')
      .attr('class', d => `node${selectedNode === d.id ? ' selected' : ''}`)
      .call(
        d3
          .drag<any, any>()
          .on('start', dragStarted)
          .on('drag', dragged)
          .on('end', dragEnded)
      );

    // Add circles for nodes
    nodes
      .append('circle')
      .attr('r', 10)
      .attr('fill', d => getNodeColor(d))
      .attr('stroke', theme === 'light' ? '#fff' : '#000')
      .attr('stroke-width', 2);

    // Add labels
    nodes
      .append('text')
      .text(d => d.id)
      .attr('x', 12)
      .attr('y', 3)
      .attr('fill', theme === 'light' ? '#333' : '#ccc');

    // Setup zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', event => {
        g.attr('transform', event.transform.toString());
        setTransform(event.transform);
      });

    svg.call(zoom);

    // Simulation tick handler
    simulation.on('tick', () => {
      links
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      nodes.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Drag handlers
    function dragStarted(event: any) {
      if (!event.active) {simulation.alphaTarget(0.3).restart();}
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragEnded(event: any) {
      if (!event.active) {simulation.alphaTarget(0);}
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Node selection handler
    nodes.on('click', (event, d) => {
      event.stopPropagation();
      setSelectedNode(d.id);
      onNodeSelect?.(d);
    });

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [
    beliefs,
    relations,
    dimensions,
    theme,
    onNodeSelect,
    onRelationSelect,
    selectedNode,
  ]);

  return (
    <div ref={containerRef} className={styles.container}>
      <svg ref={svgRef} className={styles.svg} />
      {selectedNode && (
        <div className={styles.nodeDetails}>{/* Node details panel */}</div>
      )}
    </div>
  );
};

function getNodeColor(node: BeliefNode): string {
  // Implement color mapping based on node properties
  return '#1e88e5';
}
