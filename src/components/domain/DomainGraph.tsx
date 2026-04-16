import { DomainNode, RelationType } from '@/components/domain/types/domain';
import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';

interface DomainGraphProps {
  nodes: DomainNode[];
  width?: number;
  height?: number;
  onNodeClick?: (node: DomainNode) => void;
}

export const DomainGraph: React.FC<DomainGraphProps> = ({
  nodes,
  width = 800,
  height = 600,
  onNodeClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) {
      return;
    }

    // Clear previous graph
    d3.select(svgRef.current).selectAll('*').remove();

    // Create links data
    const links = nodes.flatMap(node =>
      node.relationships.map(rel => ({
        source: node.id,
        target: rel.targetId,
        type: rel.type,
        strength: rel.strength,
        bidirectional: rel.bidirectional,
      }))
    );

    // Create the simulation
    const simulation = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3.forceLink(links).id((d: any) => d.id)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50));

    // Create SVG container
    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet');

    // Define arrow markers for different relationship types
    const markerColors: Record<RelationType, string> = {
      depends_on: '#EF4444',
      composes: '#10B981',
      implements: '#3B82F6',
      associates: '#F59E0B',
      inherits: '#8B5CF6',
    };

    svg
      .append('defs')
      .selectAll('marker')
      .data(Object.entries(markerColors))
      .join('marker')
      .attr('id', ([type]) => `arrow-${type}`)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('fill', ([, color]) => color)
      .attr('d', 'M0,-5L10,0L0,5');

    // Add links
    const link = svg
      .append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', (d: any) => markerColors[d.type])
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d: any) => d.strength * 3)
      .attr('marker-end', (d: any) => `url(#arrow-${d.type})`);

    // Add nodes
    const node = svg
      .append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .call(
        d3
          .drag<SVGGElement, any>()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      )
      .on('click', (event, d) => onNodeClick?.(d));

    // Add circles for nodes
    node
      .append('circle')
      .attr('r', 8)
      .attr('fill', (d: any) => getNodeColor(d.type));

    // Add labels
    node
      .append('text')
      .text((d: any) => d.name)
      .attr('x', 12)
      .attr('y', 4)
      .attr('class', 'text-sm')
      .style('font-size', '12px');

    // Update positions on each tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragstarted(event: any) {
      if (!event.active) {
        simulation.alphaTarget(0.3).restart();
      }
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) {
        simulation.alphaTarget(0);
      }
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [nodes, width, height, onNodeClick]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'concept':
        return '#3B82F6';
      case 'entity':
        return '#10B981';
      case 'process':
        return '#F59E0B';
      case 'rule':
        return '#EF4444';
      case 'constraint':
        return '#8B5CF6';
      default:
        return '#6B7280';
    }
  };

  return (
    <div className="relative w-full h-full min-h-[600px]" data-testid="domain-graph">
      <svg ref={svgRef} className="w-full h-full" style={{ minHeight: '600px' }} />
    </div>
  );
};
