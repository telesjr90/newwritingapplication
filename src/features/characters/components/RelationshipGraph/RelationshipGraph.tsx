import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import type { RelationshipGraphProps } from '@/features/characters/types';
import styles from '@/features/characters/components/RelationshipGraph/RelationshipGraph.module.scss';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  role: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  type: string;
  strength: number;
}

export const RelationshipGraph: React.FC<RelationshipGraphProps> = ({
  relationships,
  characters,
  onRelationshipClick,
  onCharacterClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) {return;}

    // Clear previous graph
    d3.select(svgRef.current).selectAll('*').remove();

    // Create nodes and links data
    const nodes: Node[] = characters.map(char => ({
      id: char.id,
      name: char.name,
      role: char.role,
    }));

    const links: Link[] = relationships.map(rel => ({
      source: rel.sourceId,
      target: rel.targetId,
      type: rel.type,
      strength: rel.strength,
    }));

    // Set up the SVG
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const svg = d3.select(svgRef.current);

    // Create the simulation
    const simulation = d3.forceSimulation<Node>(nodes)
      .force('link', d3.forceLink<Node, Link>(links).id(d => d.id))
      .force('charge', d3.forceManyBody().strength(-100))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create the links
    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('class', styles.link)
      .attr('stroke-width', d => Math.sqrt(d.strength));

    // Create the nodes
    const node = svg.append('g')
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('r', 5)
      .attr('class', styles.node)
      .attr('data-role', d => d.role)
      .on('click', (event, d) => {
        const character = characters.find(c => c.id === d.id);
        if (character && onCharacterClick) {
          onCharacterClick(character);
        }
      });

    // Add labels
    const label = svg.append('g')
      .selectAll('text')
      .data(nodes)
      .join('text')
      .text(d => d.name)
      .attr('class', styles.label)
      .attr('dx', 8)
      .attr('dy', 3);

    // Update positions on each tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as Node).x!)
        .attr('y1', d => (d.source as Node).y!)
        .attr('x2', d => (d.target as Node).x!)
        .attr('y2', d => (d.target as Node).y!);

      node
        .attr('cx', d => d.x!)
        .attr('cy', d => d.y!);

      label
        .attr('x', d => d.x!)
        .attr('y', d => d.y!);
    });

    // Add drag behavior
    node.call(d3.drag<SVGCircleElement, Node>()
      .on('start', (event, d) => {
        if (!event.active) {simulation.alphaTarget(0.3).restart();}
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) {simulation.alphaTarget(0);}
        d.fx = null;
        d.fy = null;
      }));

    return () => {
      simulation.stop();
    };
  }, [characters, relationships, onCharacterClick]);

  return (
    <div className={styles.graphContainer}>
      <svg ref={svgRef} className={styles.graph} />
    </div>
  );
};
