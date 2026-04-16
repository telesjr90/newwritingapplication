import React, { useEffect, useRef } from 'react';
import { DomainNode } from '@/features/analysis/components/visualization/types/domain';
import * as d3 from 'd3';

interface DomainMapProps {
  domains: DomainNode[];
  selectedDomainId?: string | null;
  selectedPatternId?: string | null;
  onDomainSelect?: (domainId: string) => void;
}

export const DomainMap = ({
  domains,
  selectedDomainId,
  selectedPatternId,
  onDomainSelect
}: DomainMapProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || domains.length === 0) {return;}

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create force simulation
    const simulation = d3.forceSimulation(domains)
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50));

    // Add relationships as links
    const links = domains.flatMap(domain => 
      domain.relationships.map(rel => ({
        source: domain.id,
        target: rel.targetId,
        type: rel.type
      }))
    );

    // Create links
    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 1);

    // Create nodes
    const node = svg.append('g')
      .selectAll('g')
      .data(domains)
      .join('g')
      .attr('class', 'domain-node')
      .call(d3.drag<SVGGElement, any>()
        .on('start', dragStarted)
        .on('drag', dragged)
        .on('end', dragEnded));

    // Add circles for nodes
    node.append('circle')
      .attr('r', d => Math.max(30, Math.min(50, d.relationships.length * 5)))
      .attr('fill', d => getNodeColor(d))
      .attr('stroke', d => 
        d.id === selectedDomainId ? '#2563eb' : 
        isNodeInPattern(d) ? '#7c3aed' : '#e5e7eb'
      )
      .attr('stroke-width', d => 
        d.id === selectedDomainId || isNodeInPattern(d) ? 3 : 1
      );

    // Add labels
    node.append('text')
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('fill', '#374151')
      .attr('font-size', '12px');

    // Handle node click
    node.on('click', (event, d) => {
      onDomainSelect?.(d.id);
    });

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      node
        .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragStarted(event: any) {
      if (!event.active) {simulation.alphaTarget(0.3).restart();}
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragEnded(event: any) {
      if (!event.active) {simulation.alphaTarget(0);}
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Helper functions
    function getNodeColor(domain: DomainNode): string {
      const complexity = domain.attributes.complexity;
      if (complexity > 0.7) {return '#fee2e2';} // red-100
      if (complexity > 0.4) {return '#fef3c7';} // yellow-100
      return '#ecfdf5'; // green-100
    }

    function isNodeInPattern(domain: DomainNode): boolean {
      return selectedPatternId !== null && domains
        .find(d => d.id === selectedPatternId)
        ?.relationships.some(r => r.targetId === domain.id) || false;
    }

    return () => {
      simulation.stop();
    };
  }, [domains, selectedDomainId, selectedPatternId, onDomainSelect]);

  return (
    <div className="relative w-full h-[600px] bg-white rounded-lg shadow-sm">
      <svg
        ref={svgRef}
        className="w-full h-full"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid meet"
      />
      <div
        ref={tooltipRef}
        className="absolute hidden bg-white p-2 rounded shadow-lg border border-gray-200 text-sm"
      />
    </div>
  );
}; 
