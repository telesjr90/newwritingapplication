import React, { useCallback, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Edge,
  Node,
  NodeTypes,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useBeliefAnalysis } from '@/features/analysis/components/hooks/useBeliefAnalysis';
import { BeliefNetwork as BeliefNetworkType } from '@/features/analysis/components/types/belief-system';
import '@/features/analysis/components/BeliefAnalysis.css';
import styles from 'BeliefAnalysis.module.scss';
import BeliefNode from '@/features/analysis/components/BeliefNode';

interface BeliefAnalysisProps {
  content: string;
}

const nodeTypes: NodeTypes = {
  beliefNode: BeliefNode,
};

export const BeliefAnalysis: React.FC<BeliefAnalysisProps> = ({ content }) => {
  const {
    beliefs,
    beliefNetwork,
    beliefConflicts,
    beliefChanges,
    beliefImpacts,
    status,
    error,
    analyzeBeliefs,
  } = useBeliefAnalysis();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (content) {
      analyzeBeliefs(content);
    }
  }, [content, analyzeBeliefs]);

  useEffect(() => {
    if (beliefNetwork) {
      const graphNodes = convertNodesToReactFlow(beliefNetwork);
      const graphEdges = convertEdgesToReactFlow(beliefNetwork);
      setNodes(graphNodes);
      setEdges(graphEdges);
    }
  }, [beliefNetwork, setNodes, setEdges]);

  const convertNodesToReactFlow = useCallback(
    (network: BeliefNetworkType): Node[] => {
      return network.nodes.map((belief, index) => ({
        id: belief.id,
        type: 'beliefNode',
        position: calculateNodePosition(index, network.nodes.length),
        data: { belief },
      }));
    },
    []
  );

  const convertEdgesToReactFlow = useCallback(
    (network: BeliefNetworkType): Edge[] => {
      return network.edges.map(relation => ({
        id: relation.id,
        source: relation.id,
        target: relation.targetBeliefId,
        type: relation.type,
        animated: relation.type === 'conflicts',
        style: {
          stroke: getEdgeColor(relation.type),
          strokeWidth: relation.strength * 2,
        },
      }));
    },
    []
  );

  const calculateNodePosition = (index: number, total: number) => {
    const radius = Math.min(window.innerWidth, window.innerHeight) * 0.4;
    const angle = (index / total) * 2 * Math.PI;
    return {
      x: radius * Math.cos(angle) + window.innerWidth / 2,
      y: radius * Math.sin(angle) + window.innerHeight / 2,
    };
  };

  const getEdgeColor = (type: string) => {
    switch (type) {
      case 'supports':
        return '#4CAF50';
      case 'conflicts':
        return '#F44336';
      case 'influences':
        return '#2196F3';
      default:
        return '#9E9E9E';
    }
  };

  if (status === 'loading') {
    return <div className={styles.loading}>Loading belief analysis...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!beliefs.length) {
    return <div className={styles.empty}>No belief data available.</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.network}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>

      <div className={styles.metrics}>
        <h3 className={styles.title}>Belief Metrics</h3>
        <ul className={styles.list}>
          {beliefNetwork?.metadata && (
            <>
              <li className={styles.listItem}>
                <strong>Coherence</strong>
                <span className={styles.severity}>
                  {(beliefNetwork.metadata.coherence * 100).toFixed(1)}%
                </span>
              </li>
              <li className={styles.listItem}>
                <strong>Stability</strong>
                <span className={styles.severity}>
                  {(beliefNetwork.metadata.stability * 100).toFixed(1)}%
                </span>
              </li>
              <li className={styles.listItem}>
                <strong>Complexity</strong>
                <span className={styles.severity}>
                  {(beliefNetwork.metadata.complexity * 100).toFixed(1)}%
                </span>
              </li>
              <li className={styles.listItem}>
                <strong>Conflict Degree</strong>
                <span className={styles.severity}>
                  {(beliefNetwork.metadata.conflictDegree * 100).toFixed(1)}%
                </span>
              </li>
            </>
          )}
        </ul>
      </div>

      <div className={styles.conflicts}>
        <h3 className={styles.title}>Belief Conflicts</h3>
        <ul className={styles.list}>
          {beliefConflicts.length > 0 ? (
            beliefConflicts.map(conflict => (
              <li key={conflict.id} className={styles.listItem}>
                <strong>{conflict.type} conflict</strong>
                <span className={styles.severity}>
                  Severity: {(conflict.severity * 100).toFixed(1)}%
                </span>
                {conflict.resolution && (
                  <div className={styles.resolution}>{conflict.resolution}</div>
                )}
              </li>
            ))
          ) : (
            <li className={styles.listItem}>
              <p>No conflicts detected.</p>
            </li>
          )}
        </ul>
      </div>

      <div className={styles.changes}>
        <h3 className={styles.title}>Recent Changes</h3>
        <ul className={styles.list}>
          {beliefChanges.length > 0 ? (
            beliefChanges.map(change => (
              <li key={change.id} className={styles.listItem}>
                <strong>{change.type}</strong>
                <div className={styles.changeCause}>{change.cause}</div>
                <div className={styles.changeDetails}>
                  <p>Previous: {change.previousState.statement}</p>
                  <p>
                    Confidence:{' '}
                    {(change.previousState.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </li>
            ))
          ) : (
            <li className={styles.listItem}>
              <p>No recent changes.</p>
            </li>
          )}
        </ul>
      </div>

      <div className={styles.impacts}>
        <h3 className={styles.title}>Character Impacts</h3>
        <ul className={styles.list}>
          {beliefImpacts.length > 0 ? (
            beliefImpacts.map(impact => (
              <li key={impact.id} className={styles.impactItem}>
                <strong>{impact.targetType}</strong>
                <span className={`${styles.impactType} ${styles[impact.type]}`}>
                  {impact.type} ({(impact.strength * 100).toFixed(1)}%)
                </span>
                <p>{impact.description}</p>
              </li>
            ))
          ) : (
            <li className={styles.impactItem}>
              <p>No impacts detected.</p>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default BeliefAnalysis;
