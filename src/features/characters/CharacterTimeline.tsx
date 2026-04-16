import * as d3 from 'd3';
import React, { useEffect, useRef, useState } from 'react';
import styles from 'CharacterTimeline.module.scss';

export interface Interaction {
  id: string;
  characters: string[];
  type: string;
  timestamp: number;
  description: string;
  intensity: number;
  location?: string;
  context?: string;
}

interface Character {
  id: string;
  name: string;
  color?: string;
  group?: string;
}

interface TimeRange {
  start: number;
  end: number;
}

interface CharacterTimelineProps {
  interactions: Interaction[];
  characters: Character[];
  width?: number;
  height?: number;
  onInteractionClick?: (interaction: Interaction) => void;
  selectedTypes?: string[];
  timeRange?: TimeRange;
  showGroups?: boolean;
}

export const CharacterTimeline: React.FC<CharacterTimelineProps> = ({
  interactions,
  characters,
  width = 800,
  height = 400,
  onInteractionClick,
  selectedTypes = [],
  timeRange,
  showGroups = false,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [filteredInteractions, setFilteredInteractions] =
    useState<Interaction[]>(interactions);

  useEffect(() => {
    // Filter interactions based on selected types and time range
    let filtered = interactions;

    if (selectedTypes.length > 0) {
      filtered = filtered.filter(i => selectedTypes.includes(i.type));
    }

    if (timeRange) {
      filtered = filtered.filter(
        i => i.timestamp >= timeRange.start && i.timestamp <= timeRange.end
      );
    }

    setFilteredInteractions(filtered);
  }, [interactions, selectedTypes, timeRange]);

  useEffect(() => {
    if (!svgRef.current || !filteredInteractions.length) {return;}

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 100, bottom: 40, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .extent([
        [0, 0],
        [width, height],
      ])
      .on('zoom', event => {
        g.attr('transform', event.transform);
      });

    // Apply zoom to SVG
    svg.call(zoom);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create scales
    const xScale = d3
      .scaleLinear()
      .domain(
        d3.extent(filteredInteractions, d => d.timestamp) as [number, number]
      )
      .range([0, innerWidth]);

    // Group characters if needed
    const characterGroups = showGroups
      ? d3.group(characters, d => d.group || 'default')
      : new Map([['all', characters]]);

    // Calculate y-scale domain based on groups
    const yDomain: string[] = [];
    characterGroups.forEach((chars, group) => {
      if (group !== 'default') {
        yDomain.push(`group:${group}`);
      }
      chars.forEach(char => yDomain.push(char.id));
    });

    const yScale = d3
      .scalePoint()
      .domain(yDomain)
      .range([0, innerHeight])
      .padding(0.5);

    // Create axes
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(10)
      .tickFormat(d => `${d}%`);

    const yAxis = d3.axisLeft(yScale).tickFormat(d => {
      if (d.startsWith('group:')) {
        return d.substring(6);
      }
      return characters.find(c => c.id === d)?.name || '';
    });

    // Add axes
    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append('g').attr('class', 'y-axis').call(yAxis);

    // Add axis labels
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 35)
      .attr('text-anchor', 'middle')
      .text('Story Progress');

    // Add group backgrounds if showing groups
    if (showGroups) {
      characterGroups.forEach((chars, group) => {
        if (group !== 'default') {
          const groupY = yScale(`group:${group}`);
          const charPositions = chars.map(c => yScale(c.id));
          const minY = Math.min(
            ...charPositions.filter((y): y is number => y !== undefined)
          );
          const maxY = Math.max(
            ...charPositions.filter((y): y is number => y !== undefined)
          );

          g.append('rect')
            .attr('class', 'character-group')
            .attr('x', -margin.left)
            .attr('y', minY! - 20)
            .attr('width', innerWidth + margin.left + margin.right)
            .attr('height', maxY! - minY! + 40)
            .attr('fill', '#f7fafc')
            .attr('opacity', 0.5);

          g.append('text')
            .attr('class', 'group-label')
            .attr('x', -margin.left + 10)
            .attr('y', groupY!)
            .text(group);
        }
      });
    }

    // Create interaction lines
    filteredInteractions.forEach(interaction => {
      const participants = interaction.characters;
      for (let i = 0; i < participants.length - 1; i++) {
        for (let j = i + 1; j < participants.length; j++) {
          const y1 = yScale(participants[i]);
          const y2 = yScale(participants[j]);
          if (y1 && y2) {
            g.append('line')
              .attr(
                'class',
                `interaction-line interaction-type ${interaction.type.toLowerCase()}`
              )
              .attr('x1', xScale(interaction.timestamp))
              .attr('y1', y1)
              .attr('x2', xScale(interaction.timestamp))
              .attr('y2', y2)
              .attr('stroke-width', interaction.intensity * 3)
              .attr('stroke-opacity', 0.6)
              .on('click', () => onInteractionClick?.(interaction))
              .on('mouseover', event => {
                const tooltip = d3.select(tooltipRef.current);
                tooltip.transition().duration(200).style('opacity', 0.9);
                tooltip
                  .html(
                    `
                                    <strong>${interaction.type}</strong>
                                    <p>
                                        ${interaction.description}<br>
                                        Intensity: ${interaction.intensity.toFixed(
                                          2
                                        )}
                                        ${
                                          interaction.location
                                            ? `<br>Location: ${interaction.location}`
                                            : ''
                                        }
                                        ${
                                          interaction.context
                                            ? `<br>Context: ${interaction.context}`
                                            : ''
                                        }
                                    </p>
                                `
                  )
                  .style('left', event.pageX + 10 + 'px')
                  .style('top', event.pageY - 28 + 'px');
              })
              .on('mouseout', () => {
                d3.select(tooltipRef.current)
                  .transition()
                  .duration(500)
                  .style('opacity', 0);
              });
          }
        }
      }
    });

    // Add character markers
    characters.forEach(character => {
      const characterInteractions = filteredInteractions.filter(i =>
        i.characters.includes(character.id)
      );

      const y = yScale(character.id);
      if (y) {
        characterInteractions.forEach(interaction => {
          g.append('circle')
            .attr('class', 'character-marker')
            .attr('cx', xScale(interaction.timestamp))
            .attr('cy', y)
            .attr('r', 5)
            .attr('fill', character.color || 'var(--primary-color)');
        });
      }
    });
  }, [
    filteredInteractions,
    characters,
    width,
    height,
    onInteractionClick,
    showGroups,
  ]);

  return (
    <div className={styles.container}>
      <svg ref={svgRef} />
      <div ref={tooltipRef} className={styles.tooltip} />
    </div>
  );
};
