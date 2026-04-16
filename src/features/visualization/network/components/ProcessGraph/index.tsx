import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { NetworkNode, ProcessGraphProps } from '../../types';
import styles from './styles.module.scss';

export const ProcessGraph: React.FC<ProcessGraphProps> = ({
  nodes,
  links,
  width = 800,
  height = 600,
  direction = 'horizontal',
  onNodeClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !nodes.length) {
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

    // Create hierarchical layout
    const hierarchy = d3
      .stratify<NetworkNode>()
      .id(d => d.id)
      .parentId(d => {
        const parentLink = links.find(link => link.target === d.id);
        return parentLink ? (parentLink.source as string) : null;
      })(nodes);

    // Configure tree layout
    const treeLayout = direction === 'horizontal' ? d3.tree() : d3.tree().nodeSize([40, 160]);
    treeLayout.size([height - 100, width - 160]);

    // Apply layout
    const processedData = treeLayout(hierarchy);

    // Create links
    const link = g
      .append('g')
      .selectAll('path')
      .data(processedData.links())
      .join('path')
      .attr('class', styles.link)
      .attr('d', d => {
        const source =
          direction === 'horizontal' ? [d.source.y, d.source.x] : [d.source.x, d.source.y];
        const target =
          direction === 'horizontal' ? [d.target.y, d.target.x] : [d.target.x, d.target.y];
        return d3.linkHorizontal()(source, target);
      });

    // Create nodes
    const node = g
      .append('g')
      .selectAll('g')
      .data(processedData.descendants())
      .join('g')
      .attr('class', styles.node)
      .attr(
        'transform',
        d =>
          `translate(${direction === 'horizontal' ? d.y : d.x},${
            direction === 'horizontal' ? d.x : d.y
          })`
      )
      .on('click', (event, d) => onNodeClick?.(d.data));

    // Add node circles
    node
      .append('circle')
      .attr('r', 20)
      .attr('fill', d => getNodeColor(d.data.type));

    // Add node labels
    node
      .append('text')
      .attr('dy', '0.31em')
      .attr('x', d => (d.children ? -24 : 24))
      .attr('text-anchor', d => (d.children ? 'end' : 'start'))
      .text(d => d.data.label)
      .attr('class', styles.nodeLabel)
      .clone(true)
      .lower()
      .attr('stroke', 'white')
      .attr('stroke-width', 3);

    // Add tooltips
    node
      .on('mouseover', (event, d) => {
        const tooltip = d3.select(tooltipRef.current);
        tooltip
          .transition()
          .duration(200)
          .style('opacity', 0.9)
          .style('left', `${event.pageX + 10}px`)
          .style('top', `${event.pageY - 28}px`);
        tooltip.html(`
          <strong>${d.data.label}</strong><br/>
          Type: ${d.data.type}<br/>
          ${d.data.strength ? `Strength: ${(d.data.strength * 100).toFixed(1)}%` : ''}
        `);
      })
      .on('mouseout', () => {
        d3.select(tooltipRef.current).transition().duration(500).style('opacity', 0);
      });

    return () => {
      // Cleanup
    };
  }, [nodes, links, width, height, direction, onNodeClick]);

  const getNodeColor = (type: string): string => {
    switch (type) {
      case 'process':
        return '#4299e1';
      case 'step':
        return '#48bb78';
      case 'decision':
        return '#ed8936';
      case 'outcome':
        return '#805ad5';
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
