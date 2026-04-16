import React, { useCallback, useEffect } from 'react';
import { useOptimizedState } from '@/features/analysis/components/hooks/useOptimizedState';
import { performanceMonitor } from '@/features/analysis/components/performance/monitor';
import { logger } from '@/features/analysis/components/logging/config';

interface BeliefNode {
  id: string;
  label: string;
  weight: number;
  connections: string[];
}

interface BeliefGraphState {
  nodes: BeliefNode[];
  isUpdating: boolean;
  lastUpdateTime: number;
  updateQueue: Array<{
    nodeId: string;
    weight: number;
  }>;
}

interface BeliefGraphUpdaterProps {
  initialNodes: BeliefNode[];
  onNodeUpdate: (nodeId: string, weight: number) => void;
  updateThreshold?: number;
  batchSize?: number;
}

export const BeliefGraphUpdater = ({
  initialNodes,
  onNodeUpdate,
  updateThreshold = 0.1,
  batchSize = 5
}: BeliefGraphUpdaterProps): React.ReactElement => {
  const [graphState, setGraphState] = useOptimizedState<BeliefGraphState>(
    {
      nodes: initialNodes,
      isUpdating: false,
      lastUpdateTime: 0,
      updateQueue: []
    },
    {
      memoize: true,
      batchTimeMs: 100, // Batch updates within 100ms
      onBatchComplete: (updates) => {
        const latest = updates[updates.length - 1];
        logger.debug('Graph state updated', {
          nodeCount: latest.nodes.length,
          queueLength: latest.updateQueue.length,
          isUpdating: latest.isUpdating
        });
      }
    }
  );

  const processUpdateQueue = useCallback(async () => {
    if (graphState.isUpdating || graphState.updateQueue.length === 0) {
      return;
    }

    const startTime = performance.now();
    try {
      setGraphState(prev => ({ ...prev, isUpdating: true }), 'high');

      // Process updates in batches
      const batch = graphState.updateQueue.slice(0, batchSize);
      const remainingQueue = graphState.updateQueue.slice(batchSize);

      // Update nodes
      const updatedNodes = [...graphState.nodes];
      for (const update of batch) {
        const nodeIndex = updatedNodes.findIndex(node => node.id === update.nodeId);
        if (nodeIndex !== -1) {
          const node = updatedNodes[nodeIndex];
          const weightDiff = Math.abs(node.weight - update.weight);
          
          if (weightDiff >= updateThreshold) {
            // Update node weight
            updatedNodes[nodeIndex] = {
              ...node,
              weight: update.weight
            };

            // Notify parent component
            onNodeUpdate(node.id, update.weight);

            // Update connected nodes with reduced weight change
            const propagationFactor = 0.5;
            node.connections.forEach(connectedId => {
              const connectedIndex = updatedNodes.findIndex(n => n.id === connectedId);
              if (connectedIndex !== -1) {
                const connectedNode = updatedNodes[connectedIndex];
                const propagatedWeight = connectedNode.weight + (weightDiff * propagationFactor);
                updatedNodes[connectedIndex] = {
                  ...connectedNode,
                  weight: Math.max(0, Math.min(1, propagatedWeight))
                };
              }
            });
          }
        }
      }

      setGraphState(
        prev => ({
          ...prev,
          nodes: updatedNodes,
          updateQueue: remainingQueue,
          isUpdating: false,
          lastUpdateTime: Date.now()
        }),
        'high'
      );

      const duration = performance.now() - startTime;
      performanceMonitor.trackInteraction('BeliefGraphUpdater', 'processUpdates', duration);
      logger.debug('Update batch processed', {
        batchSize: batch.length,
        remainingUpdates: remainingQueue.length,
        duration
      });
    } catch (error) {
      logger.error('Error processing update queue:', { error });
      setGraphState(prev => ({ ...prev, isUpdating: false }), 'high');
    }
  }, [graphState, batchSize, updateThreshold, onNodeUpdate, setGraphState]);

  const queueNodeUpdate = useCallback((nodeId: string, weight: number) => {
    setGraphState(
      prev => ({
        ...prev,
        updateQueue: [...prev.updateQueue, { nodeId, weight }]
      }),
      'low' // Use low priority for queuing updates
    );
  }, [setGraphState]);

  useEffect(() => {
    const interval = setInterval(() => {
      processUpdateQueue();
    }, 100); // Process queue every 100ms

    return () => clearInterval(interval);
  }, [processUpdateQueue]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Belief Graph</h3>
        <div className="text-sm text-gray-500">
          {graphState.updateQueue.length > 0 ? (
            `Processing updates (${graphState.updateQueue.length} remaining)`
          ) : (
            'Up to date'
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {graphState.nodes.map(node => (
          <div
            key={node.id}
            className="p-4 bg-white rounded-lg shadow"
          >
            <div className="flex justify-between items-center">
              <span className="font-medium">{node.label}</span>
              <span className="text-sm text-gray-500">
                {(node.weight * 100).toFixed(1)}%
              </span>
            </div>
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${node.weight * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 
