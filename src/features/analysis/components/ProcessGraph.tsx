import classNames from 'classnames';
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import styles from 'ProcessGraph.module.scss';

interface Node {
  id: string;
  label: string;
  type: string;
}

interface Edge {
  source: string;
  target: string;
  label?: string;
}

interface ProcessGraphProps {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId?: string | null;
  onNodeSelect?: (nodeId: string) => void;
  className?: string;
}

export const ProcessGraph = ({
  nodes,
  edges,
  selectedNodeId,
  onNodeSelect,
  className = '',
}: ProcessGraphProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !nodes.length) {return;}

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 600;

    // Clear previous content
    svg.selectAll('*').remove();

    // Create simulation
    const simulation = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3
          .forceLink(edges)
          .id((d: any) => d.id)
          .distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Draw edges
    const edgeElements = svg
      .append('g')
      .selectAll('line')
      .data(edges)
      .enter()
      .append('line')
      .attr('class', styles.edge);

    // Draw nodes
    const nodeElements = svg
      .append('g')
      .selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('r', 20)
      .attr('class', d =>
        classNames(styles.node, selectedNodeId === d.id && styles.selected)
      )
      .on('click', (event, d: any) => onNodeSelect?.(d.id));

    // Add labels
    const textElements = svg
      .append('g')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .text((d: any) => d.label)
      .attr('class', styles.nodeLabel)
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em');

    // Update positions on simulation tick
    simulation.on('tick', () => {
      edgeElements
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      nodeElements.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y);

      textElements.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y);
    });

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [nodes, edges, selectedNodeId, onNodeSelect]);

  return (
    <div className={classNames(styles.container, className)}>
      <h3 className={styles.title}>Process Flow</h3>
      <div className={styles.graphContainer}>
        <svg
          ref={svgRef}
          className={styles.graph}
          viewBox="0 0 800 600"
          preserveAspectRatio="xMidYMid meet"
        />
      </div>
    </div>
  );
};
