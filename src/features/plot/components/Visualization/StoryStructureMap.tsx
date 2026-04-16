import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import '@/features/analysis/components/StoryStructureMap.css';

export interface PlotPoint {
    id: string;
    title: string;
    description: string;
    type: 'exposition' | 'rising_action' | 'climax' | 'falling_action' | 'resolution';
    timestamp: number;
    importance: number;
    characters: string[];
    themes: string[];
    location?: string;
}

export interface StoryArc {
    id: string;
    title: string;
    plotPoints: string[];
    type: 'main' | 'subplot' | 'character_arc';
    importance: number;
    relatedCharacters: string[];
    relatedThemes: string[];
}

interface StoryStructureMapProps {
    plotPoints: PlotPoint[];
    storyArcs: StoryArc[];
    width?: number;
    height?: number;
    onPlotPointClick?: (point: PlotPoint) => void;
    onArcClick?: (arc: StoryArc) => void;
    selectedArcId?: string;
    selectedPointId?: string;
    showThemes?: boolean;
}

export const StoryStructureMap: React.FC<StoryStructureMapProps> = ({
    plotPoints,
    storyArcs,
    width = 1000,
    height = 600,
    onPlotPointClick,
    onArcClick,
    selectedArcId,
    selectedPointId,
    showThemes = false
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const [selectedPoint, setSelectedPoint] = useState<PlotPoint | null>(null);

    useEffect(() => {
        if (!svgRef.current || !plotPoints.length) {return;}

        // Clear previous visualization
        d3.select(svgRef.current).selectAll('*').remove();

        const margin = { top: 40, right: 100, bottom: 40, left: 100 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        // Create zoom behavior
        const zoom = d3.zoom<SVGSVGElement, unknown>()
            .scaleExtent([0.5, 3])
            .extent([[0, 0], [width, height]])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        // Apply zoom to SVG
        svg.call(zoom);

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Create scales
        const xScale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, innerWidth]);

        const yScale = d3.scalePoint()
            .domain(storyArcs.map(arc => arc.id))
            .range([0, innerHeight])
            .padding(0.5);

        // Draw story arc paths
        storyArcs.forEach(arc => {
            const arcPoints = arc.plotPoints
                .map(pointId => plotPoints.find(p => p.id === pointId))
                .filter((p): p is PlotPoint => p !== undefined)
                .sort((a, b) => a.timestamp - b.timestamp);

            if (arcPoints.length < 2) {return;}

            const line = d3.line<PlotPoint>()
                .x(d => xScale(d.timestamp))
                .y(() => yScale(arc.id) || 0)
                .curve(d3.curveCardinal);

            g.append('path')
                .datum(arcPoints)
                .attr('class', `story-arc ${selectedArcId === arc.id ? 'selected' : ''}`)
                .attr('d', line)
                .attr('stroke', getArcColor(arc.type))
                .attr('stroke-width', arc.importance * 3)
                .attr('fill', 'none')
                .attr('opacity', 0.6)
                .on('click', () => onArcClick?.(arc))
                .on('mouseover', (event) => {
                    const tooltip = d3.select(tooltipRef.current);
                    tooltip.transition()
                        .duration(200)
                        .style('opacity', .9);
                    tooltip.html(`
                        <strong>${arc.title}</strong><br/>
                        Type: ${arc.type.replace('_', ' ')}<br/>
                        Importance: ${(arc.importance * 100).toFixed(0)}%<br/>
                        Characters: ${arc.relatedCharacters.length}<br/>
                        Themes: ${arc.relatedThemes.length}
                    `)
                        .style('left', (event.pageX + 10) + 'px')
                        .style('top', (event.pageY - 28) + 'px');
                })
                .on('mouseout', () => {
                    d3.select(tooltipRef.current)
                        .transition()
                        .duration(500)
                        .style('opacity', 0);
                });
        });

        // Draw plot points
        plotPoints.forEach(point => {
            const relatedArcs = storyArcs.filter(arc => 
                arc.plotPoints.includes(point.id)
            );

            const y = d3.mean(relatedArcs, arc => yScale(arc.id)) || 0;

            const pointGroup = g.append('g')
                .attr('class', `plot-point ${selectedPointId === point.id ? 'selected' : ''}`)
                .attr('transform', `translate(${xScale(point.timestamp)},${y})`);

            // Add point marker
            pointGroup.append('circle')
                .attr('r', point.importance * 10)
                .attr('fill', getPointColor(point.type))
                .attr('stroke', '#fff')
                .attr('stroke-width', 2)
                .on('click', () => {
                    setSelectedPoint(point);
                    onPlotPointClick?.(point);
                })
                .on('mouseover', (event) => {
                    const tooltip = d3.select(tooltipRef.current);
                    tooltip.transition()
                        .duration(200)
                        .style('opacity', .9);
                    tooltip.html(`
                        <strong>${point.title}</strong><br/>
                        ${point.description}<br/>
                        Type: ${point.type.replace('_', ' ')}<br/>
                        Importance: ${(point.importance * 100).toFixed(0)}%<br/>
                        Characters: ${point.characters.length}<br/>
                        Themes: ${point.themes.length}
                        ${point.location ? `<br/>Location: ${point.location}` : ''}
                    `)
                        .style('left', (event.pageX + 10) + 'px')
                        .style('top', (event.pageY - 28) + 'px');
                })
                .on('mouseout', () => {
                    d3.select(tooltipRef.current)
                        .transition()
                        .duration(500)
                        .style('opacity', 0);
                });

            // Add theme indicators if enabled
            if (showThemes && point.themes.length > 0) {
                const themeArc = d3.arc()
                    .innerRadius(point.importance * 10 + 2)
                    .outerRadius(point.importance * 10 + 6)
                    .startAngle(0)
                    .endAngle(2 * Math.PI);

                pointGroup.append('path')
                    .attr('d', themeArc())
                    .attr('fill', getThemeColor(point.themes[0]))
                    .attr('opacity', 0.8);
            }
        });

        // Add axis labels
        g.append('text')
            .attr('class', 'axis-label')
            .attr('x', innerWidth / 2)
            .attr('y', innerHeight + 35)
            .attr('text-anchor', 'middle')
            .text('Story Progress (%)');

    }, [plotPoints, storyArcs, width, height, onPlotPointClick, onArcClick, selectedArcId, selectedPointId, showThemes]);

    const getArcColor = (type: StoryArc['type']): string => {
        switch (type) {
            case 'main':
                return '#4299e1';
            case 'subplot':
                return '#48bb78';
            case 'character_arc':
                return '#ed8936';
            default:
                return '#a0aec0';
        }
    };

    const getPointColor = (type: PlotPoint['type']): string => {
        switch (type) {
            case 'exposition':
                return '#4299e1';
            case 'rising_action':
                return '#48bb78';
            case 'climax':
                return '#e53e3e';
            case 'falling_action':
                return '#ed8936';
            case 'resolution':
                return '#805ad5';
            default:
                return '#a0aec0';
        }
    };

    const getThemeColor = (theme: string): string => {
        // Generate a consistent color based on the theme string
        const hash = theme.split('').reduce((acc, char) => {
            return char.charCodeAt(0) + ((acc << 5) - acc);
        }, 0);
        return `hsl(${Math.abs(hash) % 360}, 70%, 50%)`;
    };

    return (
        <div className="story-structure-map">
            <svg ref={svgRef}></svg>
            <div ref={tooltipRef} className="tooltip"></div>
        </div>
    );
}; 