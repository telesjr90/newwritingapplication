import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { BeliefNetworkGraphProps } from '../../types';
import styles from './styles.module.scss';

export const BeliefNetworkGraph: React.FC<BeliefNetworkGraphProps> = ({
  beliefs,
  relations,
  width = 800,
  height = 600,
  onBeliefClick,
  onRelationClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !beliefs.length) {
      return;
    }

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current).attr('width', width).attr('height', height);

    // Create zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', event => {
        g.attr('transform', event.transform);
      });

    // Apply zoom to SVG
    svg.call(zoom);

    const g = svg.append('g');

    // Create force simulation
    const simulation = d3
      .forceSimulation(beliefs)
      .force(
        'link',
        d3
          .forceLink(relations)
          .id(d => (d as any).id)
          .distance(100)
          .strength(d => (d as any).strength)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(60));

    // Create arrow markers for different relation types
    const markerTypes = ['supports', 'conflicts', 'influences'];
    const markerColors = {
      supports: '#38a169',
      conflicts: '#e53e3e',
      influences: '#805ad5',
    };

    svg
      .append('defs')
      .selectAll('marker')
      .data(markerTypes)
      .join('marker')
      .attr('id', d => `arrow-${d}`)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 30)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', d => markerColors[d as keyof typeof markerColors]);

    // Create links
    const link = g
      .append('g')
      .selectAll('line')
      .data(relations)
      .join('line')
      .attr('class', styles.link)
      .attr('stroke', d => markerColors[d.type as keyof typeof markerColors])
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', d => Math.sqrt(d.strength) * 2)
      .attr('marker-end', d => `url(#arrow-${d.type})`)
      .on('click', (event, d) => onRelationClick?.(d));

    // Create nodes
    const node = g
      .append('g')
      .selectAll('g')
      .data(beliefs)
      .join('g')
      .attr('class', styles.node)
      .call(d3.drag<any, any>().on('start', dragstarted).on('drag', dragged).on('end', dragended))
      .on('click', (event, d) => onBeliefClick?.(d));

    // Add node backgrounds
    node
      .append('rect')
      .attr('width', 120)
      .attr('height', 60)
      .attr('x', -60)
      .attr('y', -30)
      .attr('rx', 8)
      .attr('fill', d => getBeliefColor(d.type))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Add node text
    node
      .append('text')
      .attr('class', styles.text)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.3em')
      .text(d => truncateText(d.statement, 50));

    // Update positions on each tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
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
  }, [beliefs, relations, width, height, onBeliefClick, onRelationClick]);

  const getBeliefColor = (type: string): string => {
    switch (type) {
      case 'core':
        return '#4299e1';
      case 'supporting':
        return '#48bb78';
      case 'conflicting':
        return '#f56565';
      default:
        return '#a0aec0';
    }
  };

  const truncateText = (text: string, maxLength: number): string => {
    return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
  };

  return (
    <div className={styles.container}>
      <svg ref={svgRef} />
      <div ref={tooltipRef} className={styles.tooltip} />
    </div>
  );
};
