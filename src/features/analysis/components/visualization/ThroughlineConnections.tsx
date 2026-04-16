import { Throughline } from '@/types/throughline';
import React, { useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Edge, Network, Node, Options } from 'vis-network';

interface ThroughlineConnectionsProps {
  throughlines: Throughline[];
  connections: Array<{
    source: string;
    target: string[];
    type: string[];
  }>;
  onThroughlineClick?: (id: string) => void;
}

interface NetworkNode extends Node {
  group?: string;
  label?: string;
}

interface NetworkEdge extends Edge {
  label?: string;
  arrows?:
    | 'to'
    | 'from'
    | 'middle'
    | {
        to?: boolean;
        from?: boolean;
        middle?: boolean;
      };
  color?: {
    color: string;
    opacity?: number;
  };
}

interface NetworkEvent {
  nodes: string[];
  edges: string[];
  event: Event;
  pointer: {
    DOM: { x: number; y: number };
    canvas: { x: number; y: number };
  };
}

export const ThroughlineConnections: React.FC<ThroughlineConnectionsProps> = ({
  throughlines,
  connections,
  onThroughlineClick,
}) => {
  const networkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!networkRef.current) {
      return;
    }

    // Create nodes from throughlines and their points
    const nodes = new DataSet<NetworkNode>(
      throughlines.flatMap(t => [
        {
          id: t.id,
          label: t.title,
          group: t.type,
        },
        ...t.points.map(p => ({
          id: p.id,
          label: p.title,
          group: p.type,
        })),
      ])
    );

    // Create edges from connections
    const edges = new DataSet<NetworkEdge>(
      connections.flatMap(conn =>
        conn.target.map((target, index) => ({
          id: `${conn.source}-${target}-${index}`,
          from: conn.source,
          to: target,
          label: conn.type[index] || '',
          arrows: 'to',
          color: {
            color:
              conn.type[index] === 'theme'
                ? '#10B981'
                : conn.type[index] === 'conflict'
                ? '#F43F5E'
                : '#3B82F6',
          },
        }))
      )
    );

    const options: Options = {
      nodes: {
        shape: 'box',
        margin: 10,
        font: { size: 14 },
      },
      edges: {
        font: { size: 12, align: 'middle' },
        smooth: { type: 'cubicBezier' },
      },
      groups: {
        overall: { color: { background: '#EFF6FF', border: '#3B82F6' } },
        main: { color: { background: '#F0FDF4', border: '#10B981' } },
        impact: { color: { background: '#FEF3F2', border: '#F43F5E' } },
        relationship: { color: { background: '#FDF4FF', border: '#D946EF' } },
        internal: { color: { background: '#F5F3FF', border: '#8B5CF6' } },
      },
      physics: {
        enabled: true,
        solver: 'forceAtlas2Based',
        forceAtlas2Based: {
          gravitationalConstant: -50,
          springLength: 200,
        },
      },
    };

    const network = new Network(networkRef.current, { nodes, edges }, options);

    network.on('click', (params: NetworkEvent) => {
      if (params.nodes.length && onThroughlineClick) {
        onThroughlineClick(params.nodes[0]);
      }
    });

    return () => network.destroy();
  }, [throughlines, connections, onThroughlineClick]);

  return (
    <div
      ref={networkRef}
      style={{ height: '100%', width: '100%' }}
      className="rounded-lg border bg-white shadow-sm"
    />
  );
};
