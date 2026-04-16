import React, { useEffect, useRef } from 'react';
import { useTheme, Theme as MuiTheme } from '@mui/material';
import * as d3 from 'd3';
import { metrics } from '@/features/analysis/components/visualization/monitoring/metrics';

interface ThemeData {
    id: string;
    name: string;
    strength: number;
    occurrences: number;
    connections: Array<{
        themeId: string;
        strength: number;
    }>;
    scenes: string[];
}

interface ThemeNode extends d3.SimulationNodeDatum {
    id: string;
    name: string;
    strength: number;
    occurrences: number;
    scenes: string[];
}

interface ThemeLink extends d3.SimulationLinkDatum<ThemeNode> {
    source: string | ThemeNode;
    target: string | ThemeNode;
    strength: number;
}

interface ThemeMapProps {
    themes: ThemeData[];
    width?: number;
    height?: number;
    onThemeClick?: (theme: ThemeData) => void;
    onConnectionClick?: (source: ThemeData, target: ThemeData) => void;
}

export const ThemeMap: React.FC<ThemeMapProps> = ({
    themes,
    width = 800,
    height = 600,
    onThemeClick,
    onConnectionClick
}) => {
    const theme = useTheme<MuiTheme>();
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !containerRef.current) {return;}

        const startTime = performance.now();

        // Clear previous content
        d3.select(svgRef.current).selectAll('*').remove();

        // Create force simulation
        const simulation = d3.forceSimulation<ThemeNode>()
            .force('link', d3.forceLink<ThemeNode, ThemeLink>().id(d => d.id))
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(50));

        // Prepare data
        const nodes: ThemeNode[] = themes.map(t => ({
            id: t.id,
            name: t.name,
            strength: t.strength,
            occurrences: t.occurrences,
            scenes: t.scenes
        }));

        const links: ThemeLink[] = themes.flatMap(theme =>
            theme.connections.map(conn => ({
                source: theme.id,
                target: conn.themeId,
                strength: conn.strength
            }))
        );

        // Create SVG
        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        // Create links
        const link = svg.append('g')
            .selectAll('line')
            .data(links)
            .enter()
            .append('line')
            .attr('stroke-width', (d: ThemeLink) => Math.sqrt(d.strength) * 2)
            .attr('stroke', theme.palette?.grey?.[400] || '#bdbdbd')
            .attr('opacity', 0.6);

        // Create nodes
        const node = svg.append('g')
            .selectAll('g')
            .data(nodes)
            .enter()
            .append('g')
            .call(d3.drag<SVGGElement, ThemeNode>()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended));

        // Add circles to nodes
        node.append('circle')
            .attr('r', (d: ThemeNode) => 10 + Math.sqrt(d.occurrences) * 5)
            .attr('fill', (d: ThemeNode) => getThemeColor(d.strength))
            .attr('stroke', theme.palette?.background?.paper || '#ffffff')
            .attr('stroke-width', 2);

        // Add labels to nodes
        node.append('text')
            .text((d: ThemeNode) => d.name)
            .attr('x', 0)
            .attr('y', (d: ThemeNode) => -10 - Math.sqrt(d.occurrences) * 5)
            .attr('text-anchor', 'middle')
            .attr('fill', theme.palette?.text?.primary || '#000000')
            .style('font-size', '12px');

        // Add interaction
        node.on('click', (event: MouseEvent, d: ThemeNode) => {
            if (onThemeClick) {
                const clickedTheme = themes.find(t => t.id === d.id);
                if (clickedTheme) {
                    onThemeClick(clickedTheme);
                }
            }
        });

        link.on('click', (event: MouseEvent, d: ThemeLink) => {
            if (onConnectionClick) {
                const source = themes.find(t => t.id === (typeof d.source === 'string' ? d.source : d.source.id));
                const target = themes.find(t => t.id === (typeof d.target === 'string' ? d.target : d.target.id));
                if (source && target) {
                    onConnectionClick(source, target);
                }
            }
        });

        // Add tooltips
        const tooltip = d3.select(containerRef.current)
            .append('div')
            .attr('class', 'tooltip')
            .style('opacity', 0)
            .style('position', 'absolute')
            .style('background-color', 'white')
            .style('padding', '5px')
            .style('border', '1px solid #ddd');

        node.on('mouseover', (event: MouseEvent, d: ThemeNode) => {
            tooltip.transition()
                .duration(200)
                .style('opacity', .9);
            tooltip.html(`
                <strong>${d.name}</strong><br/>
                Strength: ${d.strength}<br/>
                Occurrences: ${d.occurrences}<br/>
                Scenes: ${d.scenes.length}
            `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 28) + 'px');
        })
            .on('mouseout', () => {
                tooltip.transition()
                    .duration(500)
                    .style('opacity', 0);
            });

        // Update force simulation
        simulation
            .nodes(nodes)
            .on('tick', () => {
                link
                    .attr('x1', (d: ThemeLink) => (d.source as ThemeNode).x!)
                    .attr('y1', (d: ThemeLink) => (d.source as ThemeNode).y!)
                    .attr('x2', (d: ThemeLink) => (d.target as ThemeNode).x!)
                    .attr('y2', (d: ThemeLink) => (d.target as ThemeNode).y!);

                node
                    .attr('transform', (d: ThemeNode) => `translate(${d.x},${d.y})`);
            });

        simulation.force<d3.ForceLink<ThemeNode, ThemeLink>>('link')!
            .links(links);

        // Drag functions
        function dragstarted(event: d3.D3DragEvent<SVGGElement, ThemeNode, unknown>, d: ThemeNode) {
            if (!event.active) {simulation.alphaTarget(0.3).restart();}
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event: d3.D3DragEvent<SVGGElement, ThemeNode, unknown>, d: ThemeNode) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event: d3.D3DragEvent<SVGGElement, ThemeNode, unknown>, d: ThemeNode) {
            if (!event.active) {simulation.alphaTarget(0);}
            d.fx = null;
            d.fy = null;
        }

        // Track render time
        const renderTime = performance.now() - startTime;
        metrics.analysisProcessingTime.observe(
            { type: 'theme_map_render' },
            renderTime / 1000
        );

        return () => {
            simulation.stop();
        };
    }, [themes, width, height, theme]);

    const getThemeColor = (strength: number): string => {
        if (strength >= 0.8) {return theme.palette?.success?.main || '#4caf50';}
        if (strength >= 0.6) {return theme.palette?.info?.main || '#2196f3';}
        if (strength >= 0.4) {return theme.palette?.warning?.main || '#ff9800';}
        return theme.palette?.error?.main || '#f44336';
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
