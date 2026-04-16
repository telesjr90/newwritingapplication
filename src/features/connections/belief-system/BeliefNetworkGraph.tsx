import React, { useCallback, useMemo } from 'react';
import { NetworkGraph } from 'src/design-system/molecules/Visualization/NetworkGraph';
import type { BeliefNode, GraphData } from 'src/types/analysis';
import styles from './BeliefNetworkGraph.module.scss';

interface BeliefNetworkGraphProps {
  beliefs: BeliefNode[];
  onBeliefSelect?: (belief: BeliefNode) => void;
  selectedBeliefId?: string;
  width?: number;
  height?: number;
}

export const BeliefNetworkGraph: React.FC<BeliefNetworkGraphProps> = ({
  beliefs,
  onBeliefSelect,
  selectedBeliefId,
  width = 800,
  height = 600,
}) => {
  // Transform belief data into graph format
  const graphData: GraphData = useMemo(() => {
    const nodes = beliefs.map(belief => ({
      id: belief.id,
      label: belief.belief,
      type: 'belief' as const,
      data: {
        confidence: belief.confidence,
        evidence: belief.evidence,
      },
    }));

    const links = beliefs.flatMap(belief =>
      belief.relatedBeliefs.map(relatedId => ({
        source: belief.id,
        target: relatedId,
        value: 1, // Could be weighted based on relationship strength
        type: 'belief-connection',
      }))
    );

    return { nodes, links };
  }, [beliefs]);

  const handleNodeClick = useCallback(
    node => {
      const belief = beliefs.find(b => b.id === node.id);
      if (belief) {
        onBeliefSelect?.(belief);
      }
    },
    [beliefs, onBeliefSelect]
  );

  return (
    <div className={styles.container}>
      <NetworkGraph
        type="belief"
        data={graphData}
        onNodeClick={handleNodeClick}
        width={width}
        height={height}
      />
      {beliefs.length === 0 && (
        <div className={styles.empty}>
          <p>No beliefs detected in the analysis</p>
        </div>
      )}
    </div>
  );
};
