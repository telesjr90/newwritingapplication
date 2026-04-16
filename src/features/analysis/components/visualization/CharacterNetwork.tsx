import { Box, Paper, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import React, { useEffect, useRef, useState } from 'react';
import { DataSet } from 'vis-data';
import { Network } from 'vis-network';

interface Character {
  id: string;
  name: string;
  type: string;
  salience: number;
}

interface Relationship {
  id: string;
  from: string;
  to: string;
  type: string;
  strength: number;
}

interface CharacterNetworkProps {
  characters: Character[];
  relationships: Relationship[];
  onCharacterSelect?: (character: Character) => void;
  height?: string;
  width?: string;
  className?: string;
}

const NetworkContainer = styled(Paper)(({ theme }) => ({
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  backgroundColor: theme.palette.background.paper,
}));

const NetworkCanvas = styled(Box)({
  width: '100%',
  height: '100%',
});

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  characters,
  relationships,
  onCharacterSelect,
  height = '600px',
  width = '100%',
  className,
}) => {
  const theme = useTheme();
  const networkRef = useRef<HTMLDivElement>(null);
  const [network, setNetwork] = useState<Network | null>(null);

  useEffect(() => {
    if (!networkRef.current) {return;}

    // Create nodes dataset
    const nodes = new DataSet(
      characters.map(char => ({
        id: char.id,
        label: char.name,
        title: `${char.name} (${char.type})`,
        value: char.salience * 10, // Node size based on character salience
        color: {
          background: theme.palette.primary.light,
          border: theme.palette.primary.main,
          highlight: {
            background: theme.palette.primary.main,
            border: theme.palette.primary.dark,
          },
        },
        font: {
          color: theme.palette.text.primary,
        },
      }))
    );

    // Create edges dataset
    const edges = new DataSet(
      relationships.map(rel => ({
        id: rel.id,
        from: rel.from,
        to: rel.to,
        label: rel.type,
        value: rel.strength,
        width: Math.max(1, rel.strength * 5),
        color: {
          color: theme.palette.secondary.main,
          highlight: theme.palette.secondary.dark,
        },
        font: {
          color: theme.palette.text.secondary,
          size: 12,
          align: 'middle',
        },
        smooth: {
          enabled: true,
          type: 'continuous',
          roundness: 0.5,
        },
      }))
    );

    // Configure network options
    const options = {
      nodes: {
        shape: 'circle',
        scaling: {
          min: 20,
          max: 50,
          label: {
            enabled: true,
            min: 14,
            max: 24,
          },
        },
        margin: {
          top: 10,
          right: 10,
          bottom: 10,
          left: 10,
        },
      },
      edges: {
        scaling: {
          min: 1,
          max: 5,
        },
      },
      physics: {
        barnesHut: {
          gravitationalConstant: -2000,
          centralGravity: 0.3,
          springLength: 200,
          springConstant: 0.04,
          damping: 0.09,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
        zoomView: true,
        dragView: true,
      },
    };

    // Create network
    const newNetwork = new Network(
      networkRef.current,
      { nodes, edges },
      options
    );

    // Set up event handlers
    newNetwork.on('selectNode', params => {
      const selectedChar = characters.find(char => char.id === params.nodes[0]);
      if (selectedChar && onCharacterSelect) {
        onCharacterSelect(selectedChar);
      }
    });

    setNetwork(newNetwork);

    // Cleanup
    return () => {
      if (network) {
        network.destroy();
      }
    };
  }, [characters, relationships, theme, onCharacterSelect]);

  return (
    <NetworkContainer
      elevation={0}
      className={className}
      sx={{ height, width }}
      data-testid="character-network"
    >
      <NetworkCanvas ref={networkRef} />
    </NetworkContainer>
  );
};

export default CharacterNetwork;
