import React, { useEffect, useRef } from 'react';
import { useTheme, Theme as MuiTheme } from '@mui/material';
import * as d3 from 'd3';
import { metrics } from '@/features/analysis/components/visualization/monitoring/metrics';
import { BaseType, Selection } from 'd3-selection';

interface TimelineEvent {
    id: string;
    title: string;
    description: string;
    timestamp: number;
    type: string;
    importance: number;
    characters: string[];
}

interface CharacterArc {
    characterId: string;
    name: string;
    arc: Array<{
        timestamp: number;
        value: number;
        event?: string;
    }>;
}

interface ArcPoint {
    timestamp: number;
    value: number;
    characterId: string;
}

interface TimelineProps {
    events: TimelineEvent[];
    characterArcs: CharacterArc[];
    onEventClick?: (event: TimelineEvent) => void;
    onArcPointClick?: (point: ArcPoint) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
    events,
    characterArcs,
    onEventClick,
    onArcPointClick
}) => {
    const theme = useTheme<MuiTheme>();
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !containerRef.current) {return;}

        const startTime = performance.now();

        // Clear previous content
        d3.select(svgRef.current).selectAll('*').remove();

        // Setup dimensions
        const margin = { top: 40, right: 40, bottom: 40, left: 60 };
        const width = containerRef.current.clientWidth - margin.left - margin.right;
        const height = containerRef.current.clientHeight - margin.top - margin.bottom;

        // Create scales
        const timeExtent = d3.extent(events, (d: TimelineEvent) => d.timestamp) as [number, number];
        const xScale = d3.scaleLinear()
            .domain(timeExtent)
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([-1, 1])
            .range([height, 0]);

        // Create SVG
        const svg = d3.select(svgRef.current)
            .attr('width', width + margin.left + margin.right)
            .attr('height', height + margin.top + margin.bottom)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Draw axes
        const xAxis = d3.axisBottom(xScale);
        const yAxis = d3.axisLeft(yScale);

        svg.append('g')
            .attr('transform', `translate(0,${height})`)
            .call(xAxis);

        svg.append('g')
            .call(yAxis);

        // Draw character arcs
        const line = d3.line<{timestamp: number; value: number}>()
            .x((d: {timestamp: number; value: number}) => xScale(d.timestamp))
            .y((d: {timestamp: number; value: number}) => yScale(d.value))
            .curve(d3.curveCatmullRom);

        characterArcs.forEach((arc, index) => {
            // Draw arc line
            svg.append('path')
                .datum(arc.arc)
                .attr('fill', 'none')
                .attr('stroke', d3.schemeCategory10[index % 10])
                .attr('stroke-width', 2)
                .attr('d', line);

            // Draw arc points
            svg.selectAll(`.arc-point-${index}`)
                .data(arc.arc)
                .enter()
                .append('circle')
                .attr('class', `arc-point-${index}`)
                .attr('cx', (d: {timestamp: number; value: number}) => xScale(d.timestamp))
                .attr('cy', (d: {timestamp: number; value: number}) => yScale(d.value))
                .attr('r', 4)
                .attr('fill', d3.schemeCategory10[index % 10])
                .on('click', function(this: BaseType, event: MouseEvent, d: {timestamp: number; value: number}) {
                    if (onArcPointClick) {
                        onArcPointClick({
                            timestamp: d.timestamp,
                            value: d.value,
                            characterId: arc.characterId
                        });
                    }
                });
        });

        // Draw events
        const events_g = svg.selectAll('.event')
            .data(events)
            .enter()
            .append('circle')
            .attr('class', 'event')
            .attr('cx', (d: TimelineEvent) => xScale(d.timestamp))
            .attr('cy', height / 2)
            .attr('r', (d: TimelineEvent) => 5 + d.importance * 2)
            .attr('fill', (d: TimelineEvent) => getEventColor(d.type));

        // Add tooltips
        const tooltip = d3.select(containerRef.current)
            .append('div')
            .attr('class', 'tooltip')
            .style('opacity', 0)
            .style('position', 'absolute')
            .style('background-color', 'white')
            .style('padding', '5px')
            .style('border', '1px solid #ddd');

        // Event handlers
        const handleMouseOver = function(this: BaseType, event: MouseEvent, d: TimelineEvent) {
            tooltip.transition()
                .duration(200)
                .style('opacity', .9);
            tooltip.html(`
                <strong>${d.title}</strong><br/>
                ${d.description}<br/>
                Characters: ${d.characters.join(', ')}
            `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 28) + 'px');
        };

        const handleMouseOut = function(this: BaseType) {
            tooltip.transition()
                .duration(500)
                .style('opacity', 0);
        };

        const handleClick = function(this: BaseType, event: MouseEvent, d: TimelineEvent) {
            if (onEventClick) {
                onEventClick(d);
            }
        };

        events_g
            .on('mouseover', handleMouseOver)
            .on('mouseout', handleMouseOut)
            .on('click', handleClick);

        // Track render time
        const renderTime = performance.now() - startTime;
        metrics.analysisProcessingTime.observe(
            { type: 'timeline_render' },
            renderTime / 1000
        );
    }, [events, characterArcs, theme]);

    const getEventColor = (type: string): string => {
        const colors: { [key: string]: string } = {
            plot: theme.palette.primary.main,
            character: theme.palette.secondary.main,
            conflict: theme.palette.error.main,
            resolution: theme.palette.success.main
        };
        return colors[type] || theme.palette.grey[500];
    };

    return (
        <div
            ref={containerRef}
            style={{
                width: '100%',
                height: '100%',
                position: 'relative'
            }}
        >
            <svg ref={svgRef} />
        </div>
    );
}; 
