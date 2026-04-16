import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import styles from 'ThemeAnalysisVisualization.module.scss';

export interface ThemeOccurrence {
  timestamp: number;
  intensity: number; // 0 to 1
  context: string;
  relatedElements: {
    characters: string[];
    locations: string[];
    events: string[];
  };
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  category: string;
  occurrences: ThemeOccurrence[];
  relationships: Array<{
    themeId: string;
    strength: number; // 0 to 1
    type: 'reinforcing' | 'contrasting' | 'complementary';
  }>;
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

interface ThemeAnalysisVisualizationProps {
  themes: Theme[];
  width?: number;
  height?: number;
  selectedThemeId?: string;
  onThemeClick?: (theme: Theme) => void;
  onOccurrenceClick?: (theme: Theme, occurrence: ThemeOccurrence) => void;
  showRelationships?: boolean;
  timeRange?: [number, number];
}

export const ThemeAnalysisVisualization: React.FC<
  ThemeAnalysisVisualizationProps
> = ({
  themes,
  width = 1000,
  height = 600,
  selectedThemeId,
  onThemeClick,
  onOccurrenceClick,
  showRelationships = true,
  timeRange,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !themes.length) {return;}

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 60, right: 120, bottom: 60, left: 200 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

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

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Calculate time range
    const effectiveTimeRange = timeRange || [
      d3.min(themes, theme => d3.min(theme.occurrences, d => d.timestamp)) || 0,
      d3.max(themes, theme => d3.max(theme.occurrences, d => d.timestamp)) ||
        100,
    ];

    // Create scales
    const xScale = d3
      .scaleLinear()
      .domain(effectiveTimeRange)
      .range([0, innerWidth]);

    const yScale = d3
      .scaleBand()
      .domain(themes.map(d => d.name))
      .range([0, innerHeight])
      .padding(0.1);

    // Create color scales
    const intensityColorScale = d3
      .scaleSequential(d3.interpolateYlOrRd)
      .domain([0, 1]);

    // Draw theme rows
    themes.forEach((theme, themeIndex) => {
      const themeGroup = g
        .append('g')
        .attr('class', styles.themeRow)
        .attr('data-testid', 'theme-row')
        .attr('transform', `translate(0,${yScale(theme.name)})`);

      // Draw theme label
      themeGroup
        .append('text')
        .attr('class', styles.themeLabel)
        .attr('x', -10)
        .attr('y', yScale.bandwidth() / 2)
        .attr('text-anchor', 'end')
        .attr('dominant-baseline', 'middle')
        .text(theme.name)
        .on('click', () => onThemeClick?.(theme));

      // Create heat map cells
      const cellWidth = innerWidth / 50; // Divide timeline into 50 segments
      const timeSegments = d3.range(
        effectiveTimeRange[0],
        effectiveTimeRange[1],
        (effectiveTimeRange[1] - effectiveTimeRange[0]) / 50
      );

      timeSegments.forEach((segmentStart, i) => {
        const segmentEnd =
          segmentStart + (effectiveTimeRange[1] - effectiveTimeRange[0]) / 50;
        const segmentOccurrences = theme.occurrences.filter(
          o => o.timestamp >= segmentStart && o.timestamp < segmentEnd
        );

        const avgIntensity = segmentOccurrences.length
          ? d3.mean(segmentOccurrences, o => o.intensity) || 0
          : 0;

        const cell = themeGroup
          .append('rect')
          .attr('class', styles.heatMapCell)
          .attr('data-testid', 'heat-map-cell')
          .attr('x', xScale(segmentStart))
          .attr('y', 0)
          .attr('width', cellWidth)
          .attr('height', yScale.bandwidth())
          .attr('fill', intensityColorScale(avgIntensity))
          .attr('opacity', 0.8)
          .on('click', () => {
            if (segmentOccurrences.length) {
              onOccurrenceClick?.(theme, segmentOccurrences[0]);
            }
          })
          .on('mouseover', event => {
            const tooltip = d3.select(tooltipRef.current);
            tooltip.transition().duration(200).style('opacity', 0.9);
            tooltip
              .html(
                `
                <strong>${theme.name}</strong><br/>
                Time: ${segmentStart.toFixed(1)} - ${segmentEnd.toFixed(1)}<br/>
                Intensity: ${(avgIntensity * 100).toFixed(0)}%<br/>
                Occurrences: ${segmentOccurrences.length}<br/><br/>
                ${segmentOccurrences
                  .map(
                    o => `
                    Context: ${o.context}<br/>
                    Related Characters: ${o.relatedElements.characters.join(
                      ', '
                    )}<br/>
                    Related Locations: ${o.relatedElements.locations.join(
                      ', '
                    )}<br/>
                    Related Events: ${o.relatedElements.events.join(', ')}
                `
                  )
                  .join('<br/><br/>')}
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

        // Add sentiment indicators
        if (segmentOccurrences.length) {
          const sentimentBar = themeGroup
            .append('g')
            .attr('class', styles.sentimentIndicator);

          const sentimentScale = d3
            .scaleLinear()
            .domain([0, 1])
            .range([0, yScale.bandwidth() / 3]);

          // Positive sentiment
          sentimentBar
            .append('rect')
            .attr('class', `${styles.sentimentBar} ${styles.positive}`)
            .attr('x', 0)
            .attr('y', -yScale.bandwidth() / 3)
            .attr('width', cellWidth / 3)
            .attr('height', sentimentScale(theme.sentiment.positive));

          // Negative sentiment
          sentimentBar
            .append('rect')
            .attr('class', `${styles.sentimentBar} ${styles.negative}`)
            .attr('x', cellWidth / 3)
            .attr('y', -yScale.bandwidth() / 3)
            .attr('width', cellWidth / 3)
            .attr('height', sentimentScale(theme.sentiment.negative));

          // Neutral sentiment
          sentimentBar
            .append('rect')
            .attr('class', `${styles.sentimentBar} ${styles.neutral}`)
            .attr('x', (cellWidth * 2) / 3)
            .attr('y', -yScale.bandwidth() / 3)
            .attr('width', cellWidth / 3)
            .attr('height', sentimentScale(theme.sentiment.neutral));
        }
      });

      // Draw theme relationships if enabled
      if (showRelationships) {
        theme.relationships.forEach(relationship => {
          const relatedTheme = themes.find(t => t.id === relationship.themeId);
          if (!relatedTheme) {return;}

          const startY = yScale(theme.name)! + yScale.bandwidth() / 2;
          const endY = yScale(relatedTheme.name)! + yScale.bandwidth() / 2;

          if (startY < endY) {
            // Only draw relationships downward
            const relationshipPath = d3.line()([
              [innerWidth + 20, startY],
              [innerWidth + 40, (startY + endY) / 2],
              [innerWidth + 20, endY],
            ]);

            g.append('path')
              .attr('class', `${styles.relationshipLine} ${relationship.type}`)
              .attr('data-testid', 'relationship-line')
              .attr('d', relationshipPath)
              .attr('stroke', getRelationshipColor(relationship.type))
              .attr('stroke-width', relationship.strength * 3)
              .attr('fill', 'none')
              .attr('opacity', 0.6);
          }
        });
      }
    });

    // Draw axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g')
      .attr('class', `${styles.axis}`)
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append('g').attr('class', `${styles.axis}`).call(yAxis);

    // Add axis labels
    g.append('text')
      .attr('class', `${styles.axisLabel}`)
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 40)
      .attr('text-anchor', 'middle')
      .text('Story Timeline');

    g.append('text')
      .attr('class', `${styles.axisLabel}`)
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -160)
      .attr('text-anchor', 'middle')
      .text('Themes');

    // Add legend
    const legend = svg.append('g').attr('class', `${styles.legend}`);

    // Intensity legend
    const intensityGradient = legend
      .append('defs')
      .append('linearGradient')
      .attr('id', 'intensity-gradient')
      .attr('x1', '0%')
      .attr('x2', '100%')
      .attr('y1', '0%')
      .attr('y2', '0%');

    intensityGradient
      .selectAll('stop')
      .data(d3.range(0, 1.1, 0.1))
      .join('stop')
      .attr('offset', d => `${d * 100}%`)
      .attr('stop-color', d => intensityColorScale(d));

    legend
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 200)
      .attr('height', 20)
      .style('fill', 'url(#intensity-gradient)');

    legend
      .append('text')
      .attr('x', 0)
      .attr('y', -5)
      .attr('text-anchor', 'start')
      .text('Theme Intensity');

    // Relationship legend
    if (showRelationships) {
      const relationshipLegend = legend
        .append('g')
        .attr('transform', 'translate(250,0)');

      const relationshipTypes: Array<Theme['relationships'][0]['type']> = [
        'reinforcing',
        'contrasting',
        'complementary',
      ];

      relationshipTypes.forEach((type, i) => {
        const relationshipGroup = relationshipLegend
          .append('g')
          .attr('transform', `translate(${i * 120},0)`);

        relationshipGroup
          .append('line')
          .attr('x1', 0)
          .attr('y1', 10)
          .attr('x2', 40)
          .attr('y2', 10)
          .attr('stroke', getRelationshipColor(type))
          .attr('stroke-width', 3);

        relationshipGroup
          .append('text')
          .attr('x', 50)
          .attr('y', 15)
          .text(type.charAt(0).toUpperCase() + type.slice(1));
      });
    }
  }, [
    themes,
    width,
    height,
    selectedThemeId,
    onThemeClick,
    onOccurrenceClick,
    showRelationships,
    timeRange,
  ]);

  const getRelationshipColor = (
    type: Theme['relationships'][0]['type']
  ): string => {
    switch (type) {
      case 'reinforcing':
        return '#48bb78';
      case 'contrasting':
        return '#e53e3e';
      case 'complementary':
        return '#4299e1';
      default:
        return '#a0aec0';
    }
  };

  return (
    <div className={styles.container}>
      <svg ref={svgRef} className={styles.svg} />
      <div ref={tooltipRef} className={styles.tooltip} />
    </div>
  );
};
