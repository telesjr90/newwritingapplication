import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Belief, BeliefRelation } from '@/features/analysis/components/types/belief-system';
import '@/features/analysis/components/BeliefNetworkGraph.css';

interface BeliefNetworkGraphProps {
    beliefs: Belief[];
    relations: BeliefRelation[];
    width?: number;
    height?: number;
    onBeliefClick?: (belief: Belief) => void;
    onRelationClick?: (relation: BeliefRelation) => void;
}

export const BeliefNetworkGraph: React.FC<BeliefNetworkGraphProps> = ({
    beliefs,
    relations,
    width = 800,
    height = 600,
    onBeliefClick,
    onRelationClick
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !beliefs.length) {return;}

        // Clear previous visualization
        d3.select(svgRef.current).selectAll('*').remove();

        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        // Create zoom behavior
        const zoom = d3.zoom<SVGSVGElement, unknown>()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        // Apply zoom to SVG
        svg.call(zoom);

        const g = svg.append('g');

        // Create force simulation
        const simulation = d3.forceSimulation<Belief>(beliefs)
            .force('link', d3.forceLink<Belief, BeliefRelation>(relations)
                .id(d => d.id)
                .distance(100)
                .strength(d => d.strength))
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(60));

        // Create arrow markers for different relation types
        const markerTypes = ['supports', 'conflicts', 'influences'];
        const markerColors = {
            supports: '#38a169',
            conflicts: '#e53e3e',
            influences: '#805ad5'
        };

        svg.append('defs').selectAll('marker')
            .data(markerTypes)
            .join('marker')
            .attr('id', d => `arrow-${d}`)
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 30)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', d => markerColors[d as keyof typeof markerColors]);

        // Create links
        const link = g.append('g')
            .selectAll('line')
            .data(relations)
            .join('line')
            .attr('class', 'belief-link')
            .attr('stroke', d => markerColors[d.type as keyof typeof markerColors])
            .attr('stroke-opacity', 0.6)
            .attr('stroke-width', d => Math.sqrt(d.strength) * 2)
            .attr('marker-end', d => `url(#arrow-${d.type})`)
            .on('click', (event, d) => onRelationClick?.(d))
            .on('mouseover', (event, d) => {
                const tooltip = d3.select(tooltipRef.current);
                tooltip.transition()
                    .duration(200)
                    .style('opacity', .9);
                tooltip.html(`
                    <strong>${d.type}</strong><br/>
                    Strength: ${(d.strength * 100).toFixed(1)}%<br/>
                    ${d.evidence.length} pieces of evidence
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

        // Create nodes
        const node = g.append('g')
            .selectAll('g')
            .data(beliefs)
            .join('g')
            .attr('class', 'belief-node')
            .call(d3.drag<any, Belief>()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended))
            .on('click', (event, d) => onBeliefClick?.(d));

        // Add node backgrounds
        node.append('rect')
            .attr('width', 120)
            .attr('height', 60)
            .attr('x', -60)
            .attr('y', -30)
            .attr('rx', 8)
            .attr('fill', d => getBeliefColor(d.type))
            .attr('stroke', '#fff')
            .attr('stroke-width', 2);

        // Add node text
        node.append('text')
            .attr('class', 'belief-text')
            .attr('text-anchor', 'middle')
            .attr('dy', '0.3em')
            .text(d => truncateText(d.statement, 50))
            .call(wrap, 110);

        // Add confidence indicators
        node.append('rect')
            .attr('class', 'confidence-bar')
            .attr('x', -50)
            .attr('y', 20)
            .attr('width', 100)
            .attr('height', 4)
            .attr('rx', 2)
            .attr('fill', '#e2e8f0');

        node.append('rect')
            .attr('class', 'confidence-fill')
            .attr('x', -50)
            .attr('y', 20)
            .attr('width', d => d.confidence * 100)
            .attr('height', 4)
            .attr('rx', 2)
            .attr('fill', '#4299e1');

        // Add tooltips to nodes
        node.on('mouseover', (event, d) => {
            const tooltip = d3.select(tooltipRef.current);
            tooltip.transition()
                .duration(200)
                .style('opacity', .9);
            tooltip.html(`
                <strong>${d.statement}</strong><br/>
                Type: ${d.type}<br/>
                Confidence: ${(d.confidence * 100).toFixed(1)}%<br/>
                Evidence: ${d.evidence.length} pieces<br/>
                Impact: ${d.impacts.length} connections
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

        // Update positions on each tick
        simulation.on('tick', () => {
            link
                .attr('x1', d => (d.source as Belief).x!)
                .attr('y1', d => (d.source as Belief).y!)
                .attr('x2', d => (d.target as Belief).x!)
                .attr('y2', d => (d.target as Belief).y!);

            node
                .attr('transform', d => `translate(${d.x},${d.y})`);
        });

        // Drag functions
        function dragstarted(event: d3.D3DragEvent<SVGGElement, Belief, Belief>, d: Belief) {
            if (!event.active) {simulation.alphaTarget(0.3).restart();}
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event: d3.D3DragEvent<SVGGElement, Belief, Belief>, d: Belief) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event: d3.D3DragEvent<SVGGElement, Belief, Belief>, d: Belief) {
            if (!event.active) {simulation.alphaTarget(0);}
            d.fx = null;
            d.fy = null;
        }

        return () => {
            simulation.stop();
        };
    }, [beliefs, relations, width, height, onBeliefClick, onRelationClick]);

    const getBeliefColor = (type: Belief['type']): string => {
        switch (type) {
            case 'core':
                return '#4299e1';
            case 'supporting':
                return '#48bb78';
            case 'conflicting':
                return '#f56565';
            default:
                return '#a0aec0';
        }
    };

    const truncateText = (text: string, maxLength: number): string => {
        return text.length > maxLength
            ? text.substring(0, maxLength - 3) + '...'
            : text;
    };

    function wrap(text: d3.Selection<SVGTextElement, Belief, SVGGElement, unknown>, width: number) {
        text.each(function() {
            const text = d3.select(this);
            const words = text.text().split(/\\s+/);
            const lineHeight = 1.1;
            const y = text.attr('y');
            const dy = parseFloat(text.attr('dy') || '0');

            let line: string[] = [];
            let lineNumber = 0;
            let tspan = text.text(null).append('tspan')
                .attr('x', 0)
                .attr('y', y)
                .attr('dy', dy + 'em');

            words.forEach(word => {
                line.push(word);
                tspan.text(line.join(' '));
                if ((tspan.node()?.getComputedTextLength() || 0) > width) {
                    line.pop();
                    tspan.text(line.join(' '));
                    line = [word];
                    tspan = text.append('tspan')
                        .attr('x', 0)
                        .attr('y', y)
                        .attr('dy', ++lineNumber * lineHeight + dy + 'em')
                        .text(word);
                }
            });
        });
    }

    return (
        <div className="belief-network-graph">
            <svg ref={svgRef}></svg>
            <div ref={tooltipRef} className="tooltip"></div>
        </div>
    );
}; 
