import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { PacingAnalysis } from '@/features/analysis/components/types/text-analysis';
import '@/features/analysis/components/PacingVisualization.css';

interface PacingVisualizationProps {
    analysis: PacingAnalysis;
    width?: number;
    height?: number;
}

export const PacingVisualization: React.FC<PacingVisualizationProps> = ({
    analysis,
    width = 600,
    height = 400
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !analysis) {return;}

        // Clear previous visualization
        d3.select(svgRef.current).selectAll('*').remove();

        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        const margin = { top: 40, right: 120, bottom: 40, left: 60 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Create scales
        const xScale = d3.scaleLinear()
            .domain([0, analysis.segments.length - 1])
            .range([0, innerWidth]);

        const yScale = d3.scaleLinear()
            .domain([0, 1])
            .range([innerHeight, 0]);

        const colorScale = d3.scaleOrdinal<string>()
            .domain(['action', 'dialogue', 'description', 'exposition'])
            .range(['#e53e3e', '#38a169', '#4299e1', '#805ad5']);

        // Create line generator for pacing
        const line = d3.line<typeof analysis.segments[0]>()
            .x((d, i) => xScale(i))
            .y(d => yScale(d.paceScore))
            .curve(d3.curveMonotoneX);

        // Create and style axes
        const xAxis = d3.axisBottom(xScale)
            .ticks(Math.min(analysis.segments.length, 10))
            .tickFormat(d => `${Math.round(Number(d) * 100 / analysis.segments.length)}%`);

        const yAxis = d3.axisLeft(yScale)
            .tickFormat(d => `${(d as number) * 100}%`);

        g.append('g')
            .attr('class', 'x-axis')
            .attr('transform', `translate(0,${innerHeight})`)
            .call(xAxis);

        g.append('g')
            .attr('class', 'y-axis')
            .call(yAxis);

        // Add axis labels
        g.append('text')
            .attr('class', 'axis-label')
            .attr('x', innerWidth / 2)
            .attr('y', innerHeight + 35)
            .attr('text-anchor', 'middle')
            .text('Text Position');

        g.append('text')
            .attr('class', 'axis-label')
            .attr('transform', 'rotate(-90)')
            .attr('x', -innerHeight / 2)
            .attr('y', -40)
            .attr('text-anchor', 'middle')
            .text('Pacing Intensity');

        // Create tooltip
        const tooltip = d3.select(tooltipRef.current)
            .style('opacity', 0)
            .attr('class', 'pacing-tooltip');

        // Draw pacing line
        g.append('path')
            .datum(analysis.segments)
            .attr('class', 'pacing-line')
            .attr('d', line)
            .style('stroke', '#2d3748');

        // Add segment markers
        g.selectAll('.segment-marker')
            .data(analysis.segments)
            .enter()
            .append('circle')
            .attr('class', 'segment-marker')
            .attr('cx', (d, i) => xScale(i))
            .attr('cy', d => yScale(d.paceScore))
            .attr('r', 5)
            .style('fill', d => colorScale(d.type))
            .on('mouseover', (event, d) => {
                tooltip.transition()
                    .duration(200)
                    .style('opacity', .9);
                tooltip.html(`
                    <strong>${d.type.charAt(0).toUpperCase() + d.type.slice(1)}</strong><br/>
                    Pace: ${(d.paceScore * 100).toFixed(1)}%<br/>
                    Intensity: ${(d.intensity * 100).toFixed(1)}%<br/>
                    Length: ${d.length} characters
                `)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', () => {
                tooltip.transition()
                    .duration(500)
                    .style('opacity', 0);
            });

        // Add legend
        const legend = svg.append('g')
            .attr('class', 'legend')
            .attr('transform', `translate(${width - margin.right + 20},${margin.top})`);

        const segmentTypes = ['action', 'dialogue', 'description', 'exposition'];
        segmentTypes.forEach((type, i) => {
            const legendItem = legend.append('g')
                .attr('transform', `translate(0,${i * 20})`);

            legendItem.append('rect')
                .attr('width', 12)
                .attr('height', 12)
                .attr('fill', colorScale(type));

            legendItem.append('text')
                .attr('x', 20)
                .attr('y', 10)
                .text(type.charAt(0).toUpperCase() + type.slice(1));
        });

        // Add title
        svg.append('text')
            .attr('x', width / 2)
            .attr('y', margin.top / 2)
            .attr('text-anchor', 'middle')
            .attr('class', 'chart-title')
            .text('Pacing Analysis');

        // Add overall pacing indicator
        const indicatorWidth = 100;
        const indicatorHeight = 40;
        const indicator = svg.append('g')
            .attr('class', 'pacing-indicator')
            .attr('transform', `translate(${width - margin.right + 20},${height - margin.bottom})`);

        indicator.append('rect')
            .attr('width', indicatorWidth)
            .attr('height', indicatorHeight)
            .attr('rx', 5)
            .attr('class', `pacing-${analysis.overall.rating}`);

        indicator.append('text')
            .attr('x', indicatorWidth / 2)
            .attr('y', indicatorHeight / 2)
            .attr('text-anchor', 'middle')
            .attr('dy', '0.3em')
            .text(`${analysis.overall.rating.charAt(0).toUpperCase() + analysis.overall.rating.slice(1)} Pace`);

    }, [analysis, width, height]);

    return (
        <div className="pacing-visualization">
            <svg ref={svgRef}></svg>
            <div ref={tooltipRef} className="tooltip"></div>
        </div>
    );
}; 
