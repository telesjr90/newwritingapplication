import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface Theme {
  id: string;
  name: string;
  weight: number;
  sentiment: number;
  category?: string;
}

interface ThemeConnection {
  sourceId: string;
  targetId: string;
  strength: number;
  context: string;
}

interface ThemeNetworkProps {
  themes: Theme[];
  connections: ThemeConnection[];
  width?: number;
  height?: number;
  onThemeClick?: (theme: Theme) => void;
  onThemeHover?: (theme: Theme | null) => void;
}

interface SimulationNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  weight: number;
  sentiment: number;
  category?: string;
}

interface SimulationLink extends d3.SimulationLinkDatum<SimulationNode> {
  sourceId: string;
  targetId: string;
  strength: number;
  context: string;
}

export const ThemeNetwork: React.FC<ThemeNetworkProps> = ({
  themes,
  connections,
  width = 800,
  height = 600,
  onThemeClick,
  onThemeHover
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [hoveredTheme, setHoveredTheme] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current || !themes.length) {return;}

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    // Create simulation nodes and links
    const simulationNodes: SimulationNode[] = themes.map(theme => ({
      ...theme,
      x: undefined,
      y: undefined,
      vx: undefined,
      vy: undefined,
      fx: undefined,
      fy: undefined
    }));

    const simulationLinks: SimulationLink[] = connections.map(conn => ({
      ...conn,
      source: conn.sourceId,
      target: conn.targetId
    }));

    // Set up the SVG container
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create the simulation
    const simulation = d3.forceSimulation<SimulationNode>(simulationNodes)
      .force('link', d3.forceLink<SimulationNode, SimulationLink>(simulationLinks)
        .id(d => d.id)
        .distance(100)
        .strength(d => d.strength * 0.5))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: SimulationNode) => Math.sqrt(d.weight) * 10));

    // Create color scale for categories
    const categories = Array.from(new Set(themes.map(t => t.category).filter(Boolean) as string[]));
    const colorScale = d3.scaleOrdinal<string>()
      .domain(categories)
      .range(d3.schemeSet3);

    // Create the links
    const links = svg.append('g')
      .selectAll('line')
      .data(simulationLinks)
      .enter()
      .append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', d => Math.sqrt(d.strength) * 2);

    // Create the nodes
    const nodes = svg.append('g')
      .selectAll('g')
      .data(simulationNodes)
      .enter()
      .append('g')
      .call(d3.drag<SVGGElement, SimulationNode>()
        .on('start', dragStarted)
        .on('drag', dragged)
        .on('end', dragEnded));

    // Add circles to nodes
    nodes.append('circle')
      .attr('r', d => Math.sqrt(d.weight) * 10)
      .attr('fill', d => d.category ? colorScale(d.category) : '#999')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Add labels to nodes
    nodes.append('text')
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', d => -Math.sqrt(d.weight) * 10 - 5)
      .attr('fill', '#333')
      .attr('font-size', '12px');

    // Add interaction handlers
    nodes
      .on('click', (event, d) => {
        setSelectedTheme(d.id);
        onThemeClick?.(d);
      })
      .on('mouseover', (event, d) => {
        setHoveredTheme(d.id);
        onThemeHover?.(d);
        highlightConnections(d.id);
      })
      .on('mouseout', () => {
        setHoveredTheme(null);
        onThemeHover?.(null);
        resetHighlights();
      });

    // Add tooltips
    nodes.append('title')
      .text((d: SimulationNode) => 
        `${d.name}\nWeight: ${Math.round(d.weight * 100)}%\nSentiment: ${Math.round(d.sentiment * 100)}%`
      );

    // Update positions on each tick
    simulation.on('tick', () => {
      links
        .attr('x1', d => (d.source as SimulationNode).x!)
        .attr('y1', d => (d.source as SimulationNode).y!)
        .attr('x2', d => (d.target as SimulationNode).x!)
        .attr('y2', d => (d.target as SimulationNode).y!);

      nodes
        .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Drag handlers
    function dragStarted(event: d3.D3DragEvent<SVGGElement, SimulationNode, SimulationNode>, d: SimulationNode) {
      if (!event.active) {simulation.alphaTarget(0.3).restart();}
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, SimulationNode, SimulationNode>, d: SimulationNode) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragEnded(event: d3.D3DragEvent<SVGGElement, SimulationNode, SimulationNode>, d: SimulationNode) {
      if (!event.active) {simulation.alphaTarget(0);}
      d.fx = null;
      d.fy = null;
    }

    // Highlight connected nodes and links
    function highlightConnections(themeId: string) {
      const connectedThemes = new Set<string>();
      connections.forEach(conn => {
        if (conn.sourceId === themeId) {connectedThemes.add(conn.targetId);}
        if (conn.targetId === themeId) {connectedThemes.add(conn.sourceId);}
      });

      nodes.selectAll('circle')
        .attr('opacity', (d: unknown) => {
          const node = d as SimulationNode;
          return node.id === themeId || connectedThemes.has(node.id) ? 1 : 0.3;
        });

      links
        .attr('stroke-opacity', d =>
          (d.source as SimulationNode).id === themeId || (d.target as SimulationNode).id === themeId ? 1 : 0.1
        );
    }

    // Reset highlights
    function resetHighlights() {
      nodes.selectAll('circle').attr('opacity', 1);
      links.attr('stroke-opacity', 0.6);
    }

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [themes, connections, width, height, selectedTheme, hoveredTheme, onThemeClick, onThemeHover]);

  return (
    <svg
      ref={svgRef}
      style={{
        maxWidth: '100%',
        height: 'auto',
        border: '1px solid #ddd',
        borderRadius: '4px'
      }}
      data-testid="theme-network"
    />
  );
}; 