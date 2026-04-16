import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { DetectedCharacter, Mention, CharacterTrait } from '@/features/analysis/components/visualization/types/dramatica';

interface ArcPoint {
  timestamp: number;
  sentiment: number;
  confidence: number;
  type: 'mention' | 'trait';
  data: Mention | CharacterTrait;
}

interface CharacterArcProps {
  character: DetectedCharacter;
  width?: number;
  height?: number;
  onPointClick?: (point: ArcPoint) => void;
}

export const CharacterArc: React.FC<CharacterArcProps> = ({
  character,
  width = 800,
  height = 300,
  onPointClick
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) {return;}

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    // Create data points from mentions and traits
    const points: ArcPoint[] = [
      ...character.mentions.map(mention => ({
        timestamp: mention.startIndex, // Using startIndex as a proxy for time
        sentiment: 0, // Default sentiment
        confidence: mention.confidence,
        type: 'mention' as const,
        data: mention
      })),
      ...character.traits?.map(trait => ({
        timestamp: Date.now(), // Traits are considered current state
        sentiment: trait.sentiment,
        confidence: trait.confidence,
        type: 'trait' as const,
        data: trait
      })) || []
    ].sort((a, b) => a.timestamp - b.timestamp);

    // Set up margins
    const margin = { top: 20, right: 20, bottom: 30, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Create scales
    const xScale = d3.scaleLinear()
      .domain(d3.extent(points, d => d.timestamp) as [number, number])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([-1, 1]) // Sentiment range
      .range([innerHeight, 0]);

    // Create SVG container
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create main group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create line generator
    const line = d3.line<ArcPoint>()
      .x(d => xScale(d.timestamp))
      .y(d => yScale(d.sentiment))
      .curve(d3.curveCatmullRom);

    // Add confidence area
    const area = d3.area<ArcPoint>()
      .x(d => xScale(d.timestamp))
      .y0(d => yScale(d.sentiment - (1 - d.confidence)))
      .y1(d => yScale(d.sentiment + (1 - d.confidence)))
      .curve(d3.curveCatmullRom);

    // Add axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(5)
      .tickFormat(d => {
        const percent = (Number(d) - points[0].timestamp) / 
          (points[points.length - 1].timestamp - points[0].timestamp);
        return `${Math.round(percent * 100)}%`;
      });

    const yAxis = d3.axisLeft(yScale)
      .ticks(5)
      .tickFormat(d => `${Number(d) > 0 ? '+' : ''}${Math.round(Number(d) * 100)}%`);

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append('g')
      .attr('class', 'y-axis')
      .call(yAxis);

    // Add confidence area
    g.append('path')
      .datum(points)
      .attr('class', 'confidence-area')
      .attr('fill', '#4daf4a')
      .attr('fill-opacity', 0.1)
      .attr('d', area);

    // Add line
    g.append('path')
      .datum(points)
      .attr('class', 'arc-line')
      .attr('fill', 'none')
      .attr('stroke', '#4daf4a')
      .attr('stroke-width', 2)
      .attr('d', line);

    // Add points
    g.selectAll('.point')
      .data(points)
      .enter()
      .append('circle')
      .attr('class', 'point')
      .attr('cx', d => xScale(d.timestamp))
      .attr('cy', d => yScale(d.sentiment))
      .attr('r', 5)
      .attr('fill', d => d.type === 'mention' ? '#4daf4a' : '#377eb8')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        onPointClick?.(d);
      });

    // Add tooltips
    g.selectAll('.point')
      .append('title')
      .text((d: unknown) => {
        const point = d as ArcPoint;
        const text = point.type === 'mention' ? 
          (point.data as Mention).text :
          `${(point.data as CharacterTrait).name} (${Math.round((point.data as CharacterTrait).confidence * 100)}% confidence)`;
        return `${text}\nSentiment: ${Math.round(point.sentiment * 100)}%`;
      });

    // Add grid lines
    g.selectAll('.grid-line')
      .data(yScale.ticks(5))
      .enter()
      .append('line')
      .attr('class', 'grid-line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .attr('stroke', '#ddd')
      .attr('stroke-dasharray', '2,2');

    // Cleanup
    return () => {
      d3.select(svgRef.current).selectAll('*').remove();
    };
  }, [character, width, height, onPointClick]);

  return (
    <svg
      ref={svgRef}
      style={{
        maxWidth: '100%',
        height: 'auto',
        border: '1px solid #ddd',
        borderRadius: '4px'
      }}
      data-testid="character-arc"
    />
  );
}; 
