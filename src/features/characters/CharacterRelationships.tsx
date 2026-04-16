import classNames from 'classnames';
import React, { useEffect, useRef, useState } from 'react';
import styles from '@/features/analysis/components/CharacterRelationships.module.scss';

interface Character {
  id: string;
  name: string;
}

interface Relationship {
  source: string;
  target: string;
  type: string;
  strength: number;
}

interface CharacterRelationshipsProps {
  characters: Character[];
  relationships: Relationship[];
}

export const CharacterRelationships: React.FC<CharacterRelationshipsProps> = ({
  characters,
  relationships,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{
    content: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    if (!containerRef.current || !characters.length || !relationships.length) {return;}

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Clear previous SVG
    select(containerRef.current).select('svg').remove();

    // Create SVG
    const svg = select(containerRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    // Create force simulation
    const simulation = forceSimulation(characters as any)
      .force('charge', forceManyBody().strength(-200))
      .force('center', forceCenter(width / 2, height / 2))
      .force(
        'link',
        forceLink(relationships)
          .id((d: any) => d.id)
          .distance(100)
      );

    // Draw links
    const links = svg
      .append('g')
      .selectAll('line')
      .data(relationships)
      .enter()
      .append('line')
      .attr('class', styles.link);

    // Draw nodes
    const nodes = svg
      .append('g')
      .selectAll('circle')
      .data(characters)
      .enter()
      .append('circle')
      .attr('r', 20)
      .attr('class', (d: Character) =>
        classNames(styles.node, {
          [styles.selected]: selectedNode === d.id,
        })
      )
      .attr('fill', (d: Character) => schemeCategory10[parseInt(d.id) % 10])
      .on('mouseover', (event: MouseEvent, d: Character) => {
        setTooltip({
          content: d.name,
          x: event.pageX,
          y: event.pageY,
        });
      })
      .on('mouseout', () => setTooltip(null))
      .on('click', (event: MouseEvent, d: Character) => {
        event.stopPropagation();
        setSelectedNode(selectedNode === d.id ? null : d.id);
      })
      .call(drag<any, any>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any
      );

    // Add labels
    const labels = svg
      .append('g')
      .selectAll('text')
      .data(characters)
      .enter()
      .append('text')
      .attr('class', styles.nodeLabel)
      .text((d: Character) => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', 30);

    // Update positions on each tick
    simulation.on('tick', () => {
      links
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      nodes.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y);

      labels.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y);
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
  }, [characters, relationships, selectedNode]);

  return (
    <div className={styles.container}>
      <div ref={containerRef} className={styles.networkContainer} />
      {tooltip && (
        <div
          className={styles.tooltip}
          style={{
            left: tooltip.x + 10,
            top: tooltip.y + 10,
          }}
        >
          <div className={styles.tooltipContent}>{tooltip.content}</div>
        </div>
      )}
    </div>
  );
};
