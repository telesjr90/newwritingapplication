import type { SymbolismGraph } from '@/features/analysis/types/symbolismTypes';
import React from 'react';
import { ForceGraph2D } from 'react-force-graph';
import styles from './SymbolismAnalysis.module.scss';

interface SymbolismAnalysisProps {
  data: SymbolismGraph;
  onSymbolClick?: (symbol: string) => void;
}

export const SymbolismAnalysis: React.FC<SymbolismAnalysisProps> = ({ data, onSymbolClick }) => {
  return (
    <div className={styles.symbolismAnalysisContainer}>
      <ForceGraph2D
        graphData={data}
        nodeLabel="name"
        nodeAutoColorBy="group"
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.01}
        onNodeClick={node => onSymbolClick?.(node.name)}
        width={800}
        height={600}
      />
    </div>
  );
};
