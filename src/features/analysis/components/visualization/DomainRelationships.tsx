import React, { useEffect, useRef } from 'react';
import { DomainNode } from '@/features/analysis/components/visualization/types/domain';
import * as d3 from 'd3';

interface DomainRelationshipsProps {
  domains: DomainNode[];
  selectedDomainId?: string | null;
  onDomainSelect?: (domainId: string) => void;
}

export const DomainRelationships = ({
  domains,
  selectedDomainId,
  onDomainSelect
}: DomainRelationshipsProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || domains.length === 0) {return;}

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create hierarchical data structure
    const hierarchyData = {
      name: 'root',
      children: domains.map(domain => ({
        ...domain,
        children: domain.relationships.map(rel => 
          domains.find(d => d.id === rel.targetId)
        ).filter(Boolean)
      }))
    };

    // Create tree layout
    const treeLayout = d3.tree()
      .size([width - 100, height - 100])
      .nodeSize([80, 120]);

    const root = d3.hierarchy(hierarchyData);
    const treeData = treeLayout(root);

    // Create links
    svg.append('g')
      .attr('transform', `translate(50, 50)`)
      .selectAll('path')
      .data(treeData.links())
      .join('path')
      .attr('d', d3.linkHorizontal()
        .x(d => (d as any).y)
        .y(d => (d as any).x)
      )
      .attr('fill', 'none')
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 1.5);

    // Create nodes
    const nodes = svg.append('g')
      .attr('transform', `translate(50, 50)`)
      .selectAll('g')
      .data(treeData.descendants())
      .join('g')
      .attr('transform', d => `translate(${d.y},${d.x})`);

    // Add node circles
    nodes.append('circle')
      .attr('r', 25)
      .attr('fill', d => getNodeColor(d.data))
      .attr('stroke', d => d.data.id === selectedDomainId ? '#2563eb' : '#e5e7eb')
      .attr('stroke-width', d => d.data.id === selectedDomainId ? 3 : 1)
      .on('click', (event, d) => {
        if (d.data.id) {onDomainSelect?.(d.data.id);}
      });

    // Add node labels
    nodes.append('text')
      .attr('dy', '0.31em')
      .attr('x', d => d.children ? -30 : 30)
      .attr('text-anchor', d => d.children ? 'end' : 'start')
      .text(d => d.data.name || '')
      .attr('fill', '#374151')
      .attr('font-size', '12px');

    // Helper function for node colors
    function getNodeColor(node: any): string {
      if (!node.attributes) {return '#f3f4f6';}
      const complexity = node.attributes.complexity;
      if (complexity > 0.7) {return '#fee2e2';}
      if (complexity > 0.4) {return '#fef3c7';}
      return '#ecfdf5';
    }
  }, [domains, selectedDomainId, onDomainSelect]);

  return (
    <div className="relative w-full h-[600px] bg-white rounded-lg shadow-sm">
      <svg
        ref={svgRef}
        className="w-full h-full"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid meet"
      />
    </div>
  );
}; 
