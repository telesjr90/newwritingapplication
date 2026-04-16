import React from 'react';
import { NetworkGraph } from 'src/design-system/molecules/Visualization/NetworkGraph';
import type { GraphData } from 'src/types/analysis';

interface NetworkGraphComponentProps {
  data: GraphData;
  onNodeClick: (node: any) => void;
}

export const NetworkGraphComponent: React.FC<NetworkGraphComponentProps> = ({
  data,
  onNodeClick,
}) => (
  <NetworkGraph type="character" data={data} onNodeClick={onNodeClick} width={800} height={600} />
);
