import React, { useCallback, useRef, useEffect } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { motion } from 'framer-motion';
import { Impact, ImpactConnection } from '@/features/analysis/components/visualization/types/impact';
import { monitoring } from '@/features/analysis/components/visualization/services/monitoring';
import { usePerformanceMonitor } from '@/features/analysis/components/visualization/hooks/usePerformanceMonitor';

interface ImpactMapProps {
  impacts: Impact[];
  connections: ImpactConnection[];
  selectedCategory: string | null;
  onCategorySelect: (category: string | null) => void;
}

interface GraphNode {
  id: string;
  name: string;
  category: string;
  magnitude: number;
  status: Impact['status'];
}

interface GraphLink {
  source: string;
  target: string;
  type: ImpactConnection['type'];
  strength: number;
}

export const ImpactMap: React.FC<ImpactMapProps> = ({
  impacts,
  connections,
  selectedCategory,
  onCategorySelect
}) => {
  const graphRef = useRef<any>(null);
  usePerformanceMonitor('ImpactMap');

  // Transform data for visualization
  const graphData = React.useMemo(() => {
    const nodes: GraphNode[] = impacts.map(impact => ({
      id: impact.id,
      name: impact.name,
      category: impact.category,
      magnitude: impact.magnitude,
      status: impact.status
    }));

    const links: GraphLink[] = connections.map(conn => ({
      source: conn.sourceId,
      target: conn.targetId,
      type: conn.type,
      strength: conn.strength
    }));

    return { nodes, links };
  }, [impacts, connections]);

  // Handle node click
  const handleNodeClick = useCallback((node: GraphNode) => {
    onCategorySelect(node.category === selectedCategory ? null : node.category);
    monitoring.logEvent('impact_map_node_clicked', {
      nodeId: node.id,
      category: node.category
    });
  }, [selectedCategory, onCategorySelect]);

  // Get node color based on status and selection
  const getNodeColor = useCallback((node: GraphNode) => {
    if (node.category === selectedCategory) {
      return '#3B82F6'; // blue-500
    }
    switch (node.status) {
      case 'active':
        return '#EF4444'; // red-500
      case 'potential':
        return '#F59E0B'; // yellow-500
      case 'mitigated':
        return '#10B981'; // green-500
      default:
        return '#6B7280'; // gray-500
    }
  }, [selectedCategory]);

  // Get link color based on type
  const getLinkColor = useCallback((link: GraphLink) => {
    switch (link.type) {
      case 'direct':
        return '#93C5FD'; // blue-300
      case 'indirect':
        return '#E5E7EB'; // gray-200
      case 'bidirectional':
        return '#818CF8'; // indigo-400
      default:
        return '#D1D5DB'; // gray-300
    }
  }, []);

  // Center view on category change
  useEffect(() => {
    if (selectedCategory && graphRef.current) {
      const node = graphData.nodes.find(n => n.category === selectedCategory);
      if (node) {
        graphRef.current.centerAt(node.x, node.y, 1000);
        graphRef.current.zoom(2.5, 1000);
      }
    }
  }, [selectedCategory, graphData.nodes]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full h-[500px] bg-gray-50 rounded-lg overflow-hidden"
      role="region"
      aria-label="Impact relationship map"
    >
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeLabel="name"
        nodeColor={getNodeColor}
        nodeRelSize={node => (node as GraphNode).magnitude * 5}
        linkWidth={link => (link as GraphLink).strength * 2}
        linkColor={getLinkColor}
        onNodeClick={handleNodeClick}
        onNodeDragEnd={node => {
          monitoring.logEvent('impact_map_node_dragged', {
            nodeId: node.id
          });
        }}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const { x, y } = node;
          const label = (node as GraphNode).name;
          const fontSize = 14 / globalScale;

          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = getNodeColor(node as GraphNode);
          ctx.beginPath();
          ctx.arc(x!, y!, (node as GraphNode).magnitude * 5, 0, 2 * Math.PI);
          ctx.fill();

          if (globalScale > 1.5) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(label, x!, y!);
          }
        }}
        cooldownTicks={50}
        d3VelocityDecay={0.3}
      />
    </motion.div>
  );
}; 
