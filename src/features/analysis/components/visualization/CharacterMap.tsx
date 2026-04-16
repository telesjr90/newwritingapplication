import React, { useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Edge, Network, Node, Options } from 'vis-network';
import useCharacterStore from '@/features/analysis/components/visualization/store/characterStore';

interface CharacterMapProps {
  width?: string;
  height?: string;
}

interface NetworkNode extends Node {
  group?: string;
}

interface NetworkEdge extends Edge {
  title?: string;
}

export const CharacterMap: React.FC<CharacterMapProps> = ({
  width = '100%',
  height = '600px',
}) => {
  const networkRef = useRef<HTMLDivElement>(null);
  const { characters, selectCharacter } = useCharacterStore();

  useEffect(() => {
    if (!networkRef.current || !characters.length) {return;}

    const nodes = new DataSet<NetworkNode>(
      characters.map(char => ({
        id: char.id,
        label: char.name,
        group: char.role,
      }))
    );

    const edges = new DataSet<NetworkEdge>(
      characters.flatMap(char =>
        char.relationships.map(rel => ({
          id: `${char.id}-${rel.targetCharacterId}`,
          from: char.id,
          to: rel.targetCharacterId,
          value: rel.strength,
          title: rel.type,
        }))
      )
    );

    const options: Options = {
      physics: {
        stabilization: true,
        barnesHut: {
          gravitationalConstant: -2000,
          springLength: 200,
        },
      },
      nodes: {
        shape: 'circle',
        size: 25,
        font: { size: 14 },
      },
      edges: {
        width: 2,
        smooth: { type: 'continuous' },
      },
    };

    const network = new Network(networkRef.current, { nodes, edges }, options);

    network.on('click', params => {
      if (params.nodes.length) {
        selectCharacter(params.nodes[0] as string);
      }
    });

    return () => network.destroy();
  }, [characters, selectCharacter]);

  return (
    <div
      ref={networkRef}
      style={{ width, height }}
      className="border rounded-lg shadow-lg bg-white"
    />
  );
};
