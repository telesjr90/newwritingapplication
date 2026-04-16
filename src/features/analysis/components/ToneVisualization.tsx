import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ToneAnalysis } from '@/features/analysis/components/types/text-analysis';
import '@/features/analysis/components/ToneVisualization.css';

interface ToneVisualizationProps {
    analysis: ToneAnalysis;
    width?: number;
    height?: number;
}

export const ToneVisualization: React.FC<ToneVisualizationProps> = ({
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

        // Create progression data for line chart
        const progressionData = analysis.progression.map((p, index) => ({
            position: index,
            intensity: p.intensity,
            tone: p.dominantTone
        }));

        // Create scales
        const xScale = d3.scaleLinear()
            .domain([0, progressionData.length - 1])
            .range([0, innerWidth]);

        const yScale = d3.scaleLinear()
            .domain([0, 1])
            .range([innerHeight, 0]);

        const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

        // Create line generator
        const line = d3.line<typeof progressionData[0]>()
            .x(d => xScale(d.position))
            .y(d => yScale(d.intensity))
            .curve(d3.curveMonotoneX);

        // Create and style axes
        const xAxis = d3.axisBottom(xScale)
            .ticks(Math.min(progressionData.length, 10))
            .tickFormat(d => `${Math.round(Number(d) * 100 / progressionData.length)}%`);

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
            .text('Tone Intensity');

        // Create tooltip
        const tooltip = d3.select(tooltipRef.current)
            .style('opacity', 0)
            .attr('class', 'tone-tooltip');

        // Draw tone progression line
        g.append('path')
            .datum(progressionData)
            .attr('class', 'tone-line')
            .attr('d', line)
            .style('stroke', colorScale(analysis.overall.primary));

        // Add data points
        g.selectAll('.tone-point')
            .data(progressionData)
            .enter()
            .append('circle')
            .attr('class', 'tone-point')
            .attr('cx', d => xScale(d.position))
            .attr('cy', d => yScale(d.intensity))
            .attr('r', 4)
            .style('fill', d => colorScale(d.tone))
            .on('mouseover', (event, d) => {
                tooltip.transition()
                    .duration(200)
                    .style('opacity', .9);
                tooltip.html(`
                    <strong>Position: ${Math.round(d.position * 100 / progressionData.length)}%</strong><br/>
                    Tone: ${d.tone}<br/>
                    Intensity: ${(d.intensity * 100).toFixed(1)}%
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
        const uniqueTones = Array.from(new Set(progressionData.map(d => d.tone)));
        const legend = svg.append('g')
            .attr('class', 'legend')
            .attr('transform', `translate(${width - margin.right + 20},${margin.top})`);

        uniqueTones.forEach((tone, i) => {
            const legendItem = legend.append('g')
                .attr('transform', `translate(0,${i * 20})`);

            legendItem.append('rect')
                .attr('width', 12)
                .attr('height', 12)
                .attr('fill', colorScale(tone));

            legendItem.append('text')
                .attr('x', 20)
                .attr('y', 10)
                .text(tone);
        });

        // Add title
        svg.append('text')
            .attr('x', width / 2)
            .attr('y', margin.top / 2)
            .attr('text-anchor', 'middle')
            .attr('class', 'chart-title')
            .text('Tone Progression Analysis');

        // Add emotional arcs
        if (analysis.emotionalArcs.length > 0) {
            const arcsContainer = svg.append('g')
                .attr('class', 'emotional-arcs')
                .attr('transform', `translate(${margin.left},${height - 20})`);

            analysis.emotionalArcs.forEach((arc, i) => {
                arcsContainer.append('text')
                    .attr('x', 0)
                    .attr('y', i * 20)
                    .attr('class', 'emotional-arc-label')
                    .text(`${arc.type} (${(arc.confidence * 100).toFixed(1)}%)`);
            });
        }

    }, [analysis, width, height]);

    return (
        <div className="tone-visualization">
            <svg ref={svgRef}></svg>
            <div ref={tooltipRef} className="tooltip"></div>
        </div>
    );
}; 
