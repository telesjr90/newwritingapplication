import React, { useCallback, useState } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { motion, AnimatePresence } from 'framer-motion';
import { DramaticaPattern } from '@/components/narrative/types/narrative';
import { ErrorBoundary } from 'react-error-boundary';
import { LoaderIcon } from 'lucide-react';

interface NetworkNode {
  id: string;
  group: string;
  value: number;
  color: string;
}

interface NetworkLink {
  source: string;
  target: string;
  value: number;
}

interface NetworkData {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

interface NetworkVisualizationProps {
  patterns: DramaticaPattern[];
  onNodeSelect?: (nodeId: string) => void;
  width?: number;
  height?: number;
}

const ErrorFallback: React.FC<{ error: Error }> = ({ error }) => (
  <div className="p-4 bg-red-50 rounded-lg">
    <h3 className="text-sm font-medium text-red-800">Visualization Error</h3>
    <p className="mt-1 text-sm text-red-600">{error.message}</p>
  </div>
);

export const NetworkVisualization: React.FC<NetworkVisualizationProps> = ({
  patterns,
  onNodeSelect,
  width = 600,
  height = 400
}) => {
  const [loading, setLoading] = useState(true);
  const [graphData, setGraphData] = useState<NetworkData>({ nodes: [], links: [] });

  const prepareGraphData = useCallback(() => {
    const nodes: NetworkNode[] = [];
    const links: NetworkLink[] = [];

    // Add pattern nodes
    patterns.forEach(pattern => {
      nodes.push({
        id: pattern.type,
        group: pattern.characteristics.quad,
        value: pattern.characteristics.intensity,
        color: getPatternColor(pattern.type)
      });

      // Add throughline connections
      Object.entries(pattern.throughlineImpact).forEach(([throughline, impact]) => {
        if (impact > 0.3) {
          links.push({
            source: pattern.type,
            target: throughline,
            value: impact
          });
        }
      });
    });

    setGraphData({ nodes, links });
    setLoading(false);
  }, [patterns]);

  React.useEffect(() => {
    prepareGraphData();
  }, [patterns, prepareGraphData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderIcon className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <h3 className="text-sm font-medium mb-4">Pattern Network</h3>
        <div className="relative" style={{ height }}>
          <ForceGraph2D
            graphData={graphData}
            nodeLabel="id"
            nodeColor={node => (node as NetworkNode).color}
            nodeRelSize={6}
            linkWidth={link => (link as NetworkLink).value * 2}
            linkColor={() => 'rgba(156, 163, 175, 0.2)'}
            onNodeClick={(node) => onNodeSelect?.(node.id as string)}
            width={width}
            height={height}
          />
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {patterns.map(pattern => (
            <motion.div
              key={pattern.type}
              className="text-xs p-2 rounded"
              style={{ backgroundColor: `${getPatternColor(pattern.type)}20` }}
              whileHover={{ scale: 1.05 }}
            >
              {pattern.type}
            </motion.div>
          ))}
        </div>
      </div>
    </ErrorBoundary>
  );
}; 
