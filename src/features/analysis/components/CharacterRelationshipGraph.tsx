import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { Character, Relationship } from '@/features/analysis/components/types/analysis';
import styles from 'CharacterAnalysis.module.scss';

interface CharacterRelationshipGraphProps {
  characters: Character[];
  relationships: Relationship[];
  selectedCharacter: Character | null;
  onCharacterSelect: (character: Character) => void;
}

export const CharacterRelationshipGraph: React.FC<
  CharacterRelationshipGraphProps
> = ({ characters, relationships, selectedCharacter, onCharacterSelect }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !characters.length) {return;}

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    // Clear previous graph
    d3.select(svgRef.current).selectAll('*').remove();

    // Create force simulation
    const simulation = d3
      .forceSimulation(characters)
      .force(
        'link',
        d3.forceLink(relationships).id((d: any) => d.id)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create SVG elements
    const svg = d3.select(svgRef.current);

    // Add links
    const links = svg
      .append('g')
      .selectAll('line')
      .data(relationships)
      .enter()
      .append('line')
      .attr('class', styles.link)
      .attr('stroke-width', d => Math.sqrt(d.strength) * 2);

    // Add nodes
    const nodes = svg
      .append('g')
      .selectAll('g')
      .data(characters)
      .enter()
      .append('g')
      .attr(
        'class',
        d =>
          `${styles.node} ${
            d.id === selectedCharacter?.id ? styles.selected : ''
          }`
      )
      .call(
        d3
          .drag()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      );

    // Add circles to nodes
    nodes
      .append('circle')
      .attr('r', 10)
      .attr('fill', d =>
        d.id === selectedCharacter?.id
          ? 'var(--primary-color)'
          : 'var(--text-color-secondary)'
      );

    // Add labels to nodes
    nodes
      .append('text')
      .text(d => d.name)
      .attr('dx', 15)
      .attr('dy', 5)
      .attr('class', styles.nodeLabel);

    // Add click handler
    nodes.on('click', (event, d) => {
      onCharacterSelect(d);
    });

    // Update positions on tick
    simulation.on('tick', () => {
      links
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      nodes.attr(
        'transform',
        d => `translate(${(d as any).x},${(d as any).y})`
      );
    });

    // Drag functions
    function dragstarted(event: any) {
      if (!event.active) {simulation.alphaTarget(0.3).restart();}
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) {simulation.alphaTarget(0);}
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [characters, relationships, selectedCharacter, onCharacterSelect]);

  return (
    <div className={styles.graphContainer}>
      <h2>Character Relationships</h2>
      <svg ref={svgRef} width="100%" height="100%" />
    </div>
  );
};
