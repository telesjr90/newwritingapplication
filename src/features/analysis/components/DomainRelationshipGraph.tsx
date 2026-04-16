import React, { useEffect, useRef } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { Domain, DomainType, RelationshipType } from '@/features/analysis/components/types/domain';

interface DomainRelationshipGraphProps {
  domain: Domain;
  relatedDomains: Domain[];
  onNodeClick?: (domain: Domain) => void;
  width?: number;
  height?: number;
}

interface GraphNode {
  id: string;
  name: string;
  type: DomainType;
  metrics: {
    stability: number;
    complexity: number;
    coverage: number;
  };
}

interface GraphLink {
  source: string;
  target: string;
  type: RelationshipType;
  strength: number;
}

export const DomainRelationshipGraph: React.FC<DomainRelationshipGraphProps> = ({
  domain,
  relatedDomains,
  onNodeClick,
  width = 800,
  height = 600
}) => {
  const graphRef = useRef<any>();

  const getNodeColor = (type: DomainType) => {
    switch (type) {
      case DomainType.CORE:
        return '#ef4444';  // red-500
      case DomainType.SUPPORTING:
        return '#3b82f6';  // blue-500
      case DomainType.GENERIC:
        return '#10b981';  // emerald-500
      default:
        return '#6b7280';  // gray-500
    }
  };

  const getLinkColor = (type: RelationshipType) => {
    switch (type) {
      case RelationshipType.DEPENDS:
        return '#ef4444';  // red-500
      case RelationshipType.SUPPORTS:
        return '#10b981';  // emerald-500
      case RelationshipType.CONFLICTS:
        return '#f59e0b';  // amber-500
      default:
        return '#6b7280';  // gray-500
    }
  };

  const nodes: GraphNode[] = [
    domain,
    ...relatedDomains
  ];

  const links: GraphLink[] = domain.relationships.map(rel => ({
    source: domain.id,
    target: rel.targetId,
    type: rel.type,
    strength: rel.strength
  }));

  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.d3Force('charge').strength(-400);
      graphRef.current.d3Force('link').distance(200);
      graphRef.current.zoomToFit(400);
    }
  }, [domain, relatedDomains]);

  return (
    <div className="bg-white shadow rounded-lg p-4">
      <ForceGraph2D
        ref={graphRef}
        width={width}
        height={height}
        graphData={{ nodes, links }}
        nodeId="id"
        nodeLabel="name"
        nodeColor={node => getNodeColor((node as GraphNode).type)}
        nodeRelSize={8}
        linkColor={link => getLinkColor((link as GraphLink).type)}
        linkWidth={link => ((link as GraphLink).strength * 5)}
        linkDirectionalParticles={3}
        linkDirectionalParticleWidth={2}
        onNodeClick={(node) => onNodeClick?.(node as Domain)}
        cooldownTicks={100}
      />
    </div>
  );
}; 
