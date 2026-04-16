import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { NetworkNode, StoryStructureMapProps } from '../../types';
import styles from './styles.module.scss';

export const StoryStructureMap: React.FC<StoryStructureMapProps> = ({
  nodes,
  links,
  width = 1000,
  height = 600,
  onNodeClick,
  selectedNodeId,
  showLabels = true,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !nodes.length) {
      return;
    }

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 100, bottom: 40, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current).attr('width', width).attr('height', height);

    // Create zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .extent([
        [0, 0],
        [width, height],
      ])
      .on('zoom', event => {
        g.attr('transform', event.transform);
      });

    // Apply zoom to SVG
    svg.call(zoom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Create scales
    const xScale = d3.scaleLinear().domain([0, 100]).range([0, innerWidth]);

    const yScale = d3
      .scalePoint()
      .domain(nodes.map(n => n.id))
      .range([0, innerHeight])
      .padding(0.5);

    // Draw story arc paths
    links.forEach(link => {
      const source = nodes.find(n => n.id === (link.source as string));
      const target = nodes.find(n => n.id === (link.target as string));

      if (!source || !target) {
        return;
      }

      const path = d3
        .line<NetworkNode>()
        .x(d => xScale(d.x || 0))
        .y(d => yScale(d.id) || 0)
        .curve(d3.curveCardinal);

      g.append('path')
        .datum([source, target])
        .attr('class', `${styles.storyArc} ${selectedNodeId === source.id ? styles.selected : ''}`)
        .attr('d', path)
        .attr('stroke', getArcColor(link.type))
        .attr('stroke-width', (link as any).strength * 3)
        .attr('fill', 'none')
        .attr('opacity', 0.6);
    });

    // Draw plot points
    nodes.forEach(node => {
      const nodeGroup = g
        .append('g')
        .attr('class', `${styles.plotPoint} ${selectedNodeId === node.id ? styles.selected : ''}`)
        .attr('transform', `translate(${xScale(node.x || 0)},${yScale(node.id) || 0})`);

      // Add point marker
      nodeGroup
        .append('circle')
        .attr('r', node.strength ? node.strength * 10 : 5)
        .attr('fill', getNodeColor(node.type))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .on('click', () => onNodeClick?.(node))
        .on('mouseover', event => {
          const tooltip = d3.select(tooltipRef.current);
          tooltip
            .transition()
            .duration(200)
            .style('opacity', 0.9)
            .style('left', `${event.pageX + 10}px`)
            .style('top', `${event.pageY - 28}px`);
          tooltip.html(`
            <strong>${node.label}</strong><br/>
            Type: ${node.type}<br/>
            ${node.strength ? `Importance: ${(node.strength * 100).toFixed(1)}%` : ''}
          `);
        })
        .on('mouseout', () => {
          d3.select(tooltipRef.current).transition().duration(500).style('opacity', 0);
        });

      // Add labels if enabled
      if (showLabels) {
        nodeGroup
          .append('text')
          .attr('dy', -15)
          .attr('text-anchor', 'middle')
          .attr('class', styles.plotLabel)
          .text(node.label);
      }
    });

    // Add axis labels
    g.append('text')
      .attr('class', styles.axisLabel)
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 35)
      .attr('text-anchor', 'middle')
      .text('Story Progress (%)');
  }, [nodes, links, width, height, onNodeClick, selectedNodeId, showLabels]);

  const getNodeColor = (type: string): string => {
    switch (type) {
      case 'exposition':
        return '#4299e1';
      case 'rising_action':
        return '#48bb78';
      case 'climax':
        return '#e53e3e';
      case 'falling_action':
        return '#ed8936';
      case 'resolution':
        return '#805ad5';
      default:
        return '#a0aec0';
    }
  };

  const getArcColor = (type: string): string => {
    switch (type) {
      case 'main':
        return '#4299e1';
      case 'subplot':
        return '#48bb78';
      case 'character_arc':
        return '#ed8936';
      default:
        return '#a0aec0';
    }
  };

  return (
    <div className={styles.container}>
      <svg ref={svgRef} />
      <div ref={tooltipRef} className={styles.tooltip} />
    </div>
  );
};
