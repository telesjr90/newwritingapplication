import * as d3 from 'd3';
import React, { useEffect, useRef, useState } from 'react';
import {
  Character,
  CharacterNetwork,
  Relationship,
  RelationType,
} from '@/features/analysis/components/visualization/CharacterNetwork/CharacterNetwork';

interface CharacterNetworkGraphProps {
  network: CharacterNetwork;
  width: number;
  height: number;
  onNodeSelect?: (character: Character) => void;
  onRelationshipSelect?: (
    source: Character,
    target: Character,
    relationship: Relationship
  ) => void;
}

interface NetworkNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  importance: number;
  color: string;
}

interface NetworkLink extends d3.SimulationLinkDatum<NetworkNode> {
  type: RelationType;
  strength: number;
  sentiment: number;
}

export const CharacterNetworkGraph: React.FC<CharacterNetworkGraphProps> = ({
  network,
  width,
  height,
  onNodeSelect,
  onRelationshipSelect,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [simulation, setSimulation] =
    useState<d3.Simulation<NetworkNode, NetworkLink>>();
  const [transform, setTransform] = useState<d3.ZoomTransform>(d3.zoomIdentity);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current) {return;}

    // Convert network data to D3 format
    const nodes: NetworkNode[] = Array.from(network.characters.values()).map(
      char => ({
        id: char.id,
        name: char.name,
        importance: char.importance,
        color: getNodeColor(char),
      })
    );

    const links: NetworkLink[] = [];
    network.relationships.forEach((relations, sourceId) => {
      relations.forEach((relation, targetId) => {
        links.push({
          source: sourceId,
          target: targetId,
          type: relation.type,
          strength: relation.strength,
          sentiment: relation.sentiment,
        });
      });
    });

    // Initialize force simulation
    const sim = d3
      .forceSimulation<NetworkNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<NetworkNode, NetworkLink>(links)
          .id(d => d.id)
          .distance(link => calculateLinkDistance(link))
          .strength(link => link.strength)
      )
      .force(
        'charge',
        d3.forceManyBody().strength(d => -50 * (d.importance || 1))
      )
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force(
        'collision',
        d3.forceCollide().radius(d => calculateNodeRadius(d))
      )
      .on('tick', () => updateGraph());

    setSimulation(sim);

    return () => {
      sim.stop();
    };
  }, [network, width, height]);

  useEffect(() => {
    if (!svgRef.current || !simulation) {return;}

    const svg = d3.select(svgRef.current);
    const container = svg.select<SVGGElement>('.network-container');

    // Clear previous elements
    container.selectAll('*').remove();

    // Create link elements
    const links = container
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(
        simulation
          .force<d3.ForceLink<NetworkNode, NetworkLink>>('link')
          ?.links() || []
      )
      .enter()
      .append('line')
      .attr('stroke-width', d => Math.sqrt(d.strength || 1) * 2)
      .attr('stroke', d => getLinkColor(d))
      .on('click', (event, d) => handleLinkClick(event, d));

    // Create node elements
    const nodes = container
      .append('g')
      .attr('class', 'nodes')
      .selectAll('circle')
      .data(simulation.nodes())
      .enter()
      .append('g')
      .attr('class', 'node')
      .call(
        d3
          .drag<SVGGElement, NetworkNode>()
          .on('start', dragStarted)
          .on('drag', dragged)
          .on('end', dragEnded)
      )
      .on('click', (event, d) => handleNodeClick(event, d));

    nodes
      .append('circle')
      .attr('r', d => calculateNodeRadius(d))
      .attr('fill', d => d.color)
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    nodes
      .append('text')
      .text(d => d.name)
      .attr('dy', d => calculateNodeRadius(d) + 15)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .style('font-size', '12px');

    // Setup zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', event => {
        container.attr('transform', event.transform.toString());
        setTransform(event.transform);
      });

    svg.call(zoom);

    function updateGraph() {
      links
        .attr('x1', d => (d.source as NetworkNode).x || 0)
        .attr('y1', d => (d.source as NetworkNode).y || 0)
        .attr('x2', d => (d.target as NetworkNode).x || 0)
        .attr('y2', d => (d.target as NetworkNode).y || 0);

      nodes.attr('transform', d => `translate(${d.x || 0},${d.y || 0})`);
    }

    function dragStarted(
      event: d3.D3DragEvent<SVGGElement, NetworkNode, unknown>,
      d: NetworkNode
    ) {
      if (!event.active) {simulation.alphaTarget(0.3).restart();}
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(
      event: d3.D3DragEvent<SVGGElement, NetworkNode, unknown>,
      d: NetworkNode
    ) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragEnded(
      event: d3.D3DragEvent<SVGGElement, NetworkNode, unknown>,
      d: NetworkNode
    ) {
      if (!event.active) {simulation.alphaTarget(0);}
      d.fx = null;
      d.fy = null;
    }
  }, [simulation, transform]);

  const handleNodeClick = (event: MouseEvent, node: NetworkNode) => {
    event.stopPropagation();
    setSelectedNode(node.id === selectedNode ? null : node.id);
    if (onNodeSelect) {
      const character = network.characters.get(node.id);
      if (character) {onNodeSelect(character);}
    }
  };

  const handleLinkClick = (event: MouseEvent, link: NetworkLink) => {
    event.stopPropagation();
    if (onRelationshipSelect) {
      const source = network.characters.get((link.source as NetworkNode).id);
      const target = network.characters.get((link.target as NetworkNode).id);
      const relationship = network.relationships
        .get((link.source as NetworkNode).id)
        ?.get((link.target as NetworkNode).id);
      if (source && target && relationship) {
        onRelationshipSelect(source, target, relationship);
      }
    }
  };

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      style={{ background: '#f8f9fa' }}
    >
      <g className="network-container" />
    </svg>
  );
};

// Utility functions
function getNodeColor(character: Character): string {
  const importanceScale = d3
    .scaleLinear<string>()
    .domain([0, 1])
    .range(['#69b3a2', '#3498db']);
  return importanceScale(character.importance);
}

function getLinkColor(link: NetworkLink): string {
  switch (link.type) {
    case RelationType.ALLY:
      return '#2ecc71';
    case RelationType.ENEMY:
      return '#e74c3c';
    case RelationType.FAMILY:
      return '#9b59b6';
    case RelationType.FRIEND:
      return '#3498db';
    case RelationType.MENTOR:
      return '#f1c40f';
    case RelationType.RIVAL:
      return '#e67e22';
    case RelationType.ROMANTIC:
      return '#ff7979';
    case RelationType.SUBORDINATE:
      return '#95a5a6';
    default:
      return '#bdc3c7';
  }
}

function calculateNodeRadius(node: NetworkNode): number {
  return Math.max(5, Math.min(20, 10 * (node.importance || 1)));
}

function calculateLinkDistance(link: NetworkLink): number {
  return 100 * (1 - (link.strength || 0));
}

