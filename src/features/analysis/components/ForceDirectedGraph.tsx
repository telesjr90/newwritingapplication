import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import '@/features/analysis/components/ForceDirectedGraph.css';

export interface Node extends d3.SimulationNodeDatum {
    id: string;
    label: string;
    type: string;
    strength?: number;
    x?: number;
    y?: number;
    fx?: number | null;
    fy?: number | null;
}

export interface Link extends d3.SimulationLinkDatum<Node> {
    source: string | Node;
    target: string | Node;
    type: string;
    strength: number;
}

interface ForceDirectedGraphProps {
    nodes: Node[];
    links: Link[];
    width?: number;
    height?: number;
    onNodeClick?: (node: Node) => void;
}

export const ForceDirectedGraph: React.FC<ForceDirectedGraphProps> = ({
    nodes,
    links,
    width = 800,
    height = 600,
    onNodeClick
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !nodes.length) {return;}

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

        // Create main group for zoom/pan
        const g = svg.append('g');

        // Create force simulation
        const simulation = d3.forceSimulation<Node>(nodes)
            .force('link', d3.forceLink<Node, Link>(links)
                .id(d => d.id)
                .distance(100)
                .strength(d => d.strength))
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(50));

        // Create arrow marker for directed links
        svg.append('defs').selectAll('marker')
            .data(['arrow'])
            .join('marker')
            .attr('id', d => d)
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 25)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', '#999');

        // Create links
        const link = g.append('g')
            .selectAll('line')
            .data(links)
            .join('line')
            .attr('stroke', '#999')
            .attr('stroke-opacity', 0.6)
            .attr('stroke-width', d => Math.sqrt(d.strength) * 2)
            .attr('marker-end', 'url(#arrow)');

        // Create nodes
        const node = g.append('g')
            .selectAll<SVGGElement, Node>('g')
            .data(nodes)
            .join('g')
            .attr('class', 'node')
            .call(d3.drag<SVGGElement, Node>()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended))
            .on('click', (event, d) => onNodeClick?.(d));

        // Add circles to nodes
        node.append('circle')
            .attr('r', 20)
            .attr('fill', d => getNodeColor(d.type));

        // Add labels to nodes
        node.append('text')
            .text(d => d.label)
            .attr('x', 0)
            .attr('y', 30)
            .attr('text-anchor', 'middle')
            .attr('fill', '#333');

        // Add tooltips
        const tooltip = d3.select(tooltipRef.current);
        
        node.on('mouseover', (event, d) => {
            tooltip.transition()
                .duration(200)
                .style('opacity', .9);
            tooltip.html(`
                <strong>${d.label}</strong><br/>
                Type: ${d.type}<br/>
                ${d.strength ? `Strength: ${d.strength}` : ''}
            `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 28) + 'px');
        })
            .on('mouseout', () => {
                tooltip.transition()
                    .duration(500)
                    .style('opacity', 0);
            });

        // Update positions on each tick
        simulation.on('tick', () => {
            link
                .attr('x1', d => (d.source as Node).x!)
                .attr('y1', d => (d.source as Node).y!)
                .attr('x2', d => (d.target as Node).x!)
                .attr('y2', d => (d.target as Node).y!);

            node
                .attr('transform', d => `translate(${d.x},${d.y})`);
        });

        // Drag functions
        function dragstarted(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
            if (!event.active) {simulation.alphaTarget(0.3).restart();}
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
            if (!event.active) {simulation.alphaTarget(0);}
            d.fx = null;
            d.fy = null;
        }

        return () => {
            simulation.stop();
        };
    }, [nodes, links, width, height, onNodeClick]);

    const getNodeColor = (type: string): string => {
        switch (type) {
            case 'character':
                return '#4299e1';
            case 'belief':
                return '#48bb78';
            case 'theme':
                return '#ed8936';
            default:
                return '#a0aec0';
        }
    };

    return (
        <div className="force-directed-graph">
            <svg ref={svgRef}></svg>
            <div ref={tooltipRef} className="tooltip"></div>
        </div>
    );
}; 