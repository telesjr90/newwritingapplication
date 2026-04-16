import { BeliefGraphProps } from '@/features/analysis/types/props';
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import styles from '@/features/analysis/components/belief/BeliefGraph.module.css';

export const BeliefGraph = ({
  beliefs,
  beliefEdges,
  selectedDomainId,
  isLoading,
  error,
}: BeliefGraphProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);

  if (isLoading) {
    return (
      <div className={styles['belief-graph']}>
        <div className={styles.loading}>Loading belief graph...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles['belief-graph']}>
        <div className={styles.error}>Error: {error.message}</div>
      </div>
    );
  }

  useEffect(() => {
    if (!svgRef.current || beliefs.length === 0) {return;}

    const width = 600;
    const height = 400;
    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create force simulation
    const simulation = d3
      .forceSimulation(beliefs as any)
      .force(
        'link',
        d3.forceLink(beliefEdges).id((d: any) => d.id)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    // Create edges
    const edges = svg
      .append('g')
      .selectAll('line')
      .data(beliefEdges)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', d => d.strength)
      .attr('stroke-width', d => d.strength * 3);

    // Create nodes
    const nodes = svg
      .append('g')
      .selectAll('g')
      .data(beliefs)
      .join('g')
      .attr('class', 'belief-node');

    // Add circles to nodes
    nodes
      .append('circle')
      .attr('r', d => 20 + d.influence * 10)
      .attr('fill', d => {
        const certaintyColor = d3.interpolateRdYlBu(d.certainty);
        const color = d3.color(certaintyColor);
        return color ? color.darker(0.5).toString() : '#666';
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('opacity', 0.7);

    // Add labels to nodes
    nodes
      .append('text')
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('fill', '#fff')
      .attr('font-size', '10px')
      .style('text-shadow', '1px 1px 1px rgba(0,0,0,0.5)');

    // Add type labels
    nodes
      .append('text')
      .text(d => `${d.type} (${Math.round(d.certainty * 100)}%)`)
      .attr('text-anchor', 'middle')
      .attr('dy', '1.5em')
      .attr('fill', '#fff')
      .attr('font-size', '8px')
      .style('text-shadow', '1px 1px 1px rgba(0,0,0,0.5)');

    // Add tooltips
    nodes.append('title').text(
      d => `
        Name: ${d.name}
        Type: ${d.type}
        Certainty: ${Math.round(d.certainty * 100)}%
        Influence: ${Math.round(d.influence * 100)}%
      `
    );

    // Update positions on simulation tick
    simulation.on('tick', () => {
      edges
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      nodes.attr(
        'transform',
        d => `translate(${(d as any).x},${(d as any).y})`
      );
    });

    // Add zoom behavior
    const zoom = d3
      .zoom()
      .scaleExtent([0.5, 2])
      .on('zoom', event => {
        svg.selectAll('g').attr('transform', event.transform);
      });

    svg.call(zoom as any);

    return () => {
      simulation.stop();
    };
  }, [beliefs, beliefEdges, selectedDomainId]);

  return (
    <div className={styles['belief-graph']}>
      <svg ref={svgRef} width="600" height="400" />
    </div>
  );
};
