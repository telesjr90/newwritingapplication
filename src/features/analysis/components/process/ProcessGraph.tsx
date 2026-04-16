import { ProcessGraphProps } from '@/features/analysis/types/props';
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import styles from '@/features/analysis/components/process/ProcessGraph.module.css';

export const ProcessGraph = ({
  processes,
  processEdges,
  selectedDomainId,
  isLoading,
  error,
}: ProcessGraphProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);

  if (isLoading) {
    return (
      <div className={styles['process-graph']}>
        <div className={styles.loading}>Loading process graph...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles['process-graph']}>
        <div className={styles.error}>Error: {error.message}</div>
      </div>
    );
  }

  useEffect(() => {
    if (!svgRef.current || processes.length === 0) {return;}

    const width = 600;
    const height = 400;
    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create force simulation
    const simulation = d3
      .forceSimulation(processes as any)
      .force(
        'link',
        d3.forceLink(processEdges).id((d: any) => d.id)
      )
      .force('charge', d3.forceManyBody().strength(-100))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create arrow marker
    svg
      .append('defs')
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', '#999')
      .style('stroke', 'none');

    // Create edges
    const edges = svg
      .append('g')
      .selectAll('line')
      .data(processEdges)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 1)
      .attr('marker-end', 'url(#arrowhead)');

    // Create nodes
    const nodes = svg
      .append('g')
      .selectAll('g')
      .data(processes)
      .join('g')
      .attr('class', 'process-node');

    // Add circles to nodes
    nodes
      .append('circle')
      .attr('r', 20)
      .attr('fill', d =>
        d.parentIds.includes(selectedDomainId || '') ? '#ff7f0e' : '#1f77b4'
      )
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Add labels to nodes
    nodes
      .append('text')
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('fill', '#fff')
      .attr('font-size', '10px');

    // Add type labels
    nodes
      .append('text')
      .text(d => d.type)
      .attr('text-anchor', 'middle')
      .attr('dy', '1.5em')
      .attr('fill', '#666')
      .attr('font-size', '8px');

    // Add tooltips
    nodes.append('title').text(
      d => `
        Name: ${d.name}
        Type: ${d.type}
        Parent IDs: ${d.parentIds.join(', ')}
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
  }, [processes, processEdges, selectedDomainId]);

  if (processes.length === 0) {
    return (
      <div className={styles['process-graph']}>
        <div className={styles['no-data']}>No processes to display</div>
      </div>
    );
  }

  return (
    <div className={styles['process-graph']}>
      <svg ref={svgRef} width="600" height="400" />
    </div>
  );
};
