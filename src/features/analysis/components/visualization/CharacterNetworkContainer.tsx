import React, { useCallback, useEffect, useState } from 'react';
import {
  Character,
  CharacterNetwork,
  Relationship,
} from '@/features/analysis/components/visualization/CharacterNetwork/CharacterNetwork';
import { CharacterNetworkGraph } from '@/features/analysis/components/visualization/CharacterNetworkGraph';
import {
  GroupingStrategy,
  HighlightMode,
  LayoutType,
  NetworkControls,
  NetworkControlsConfig,
} from '@/features/analysis/components/visualization/NetworkControls';

interface CharacterNetworkContainerProps {
  network: CharacterNetwork;
  width: number;
  height: number;
  onCharacterSelect?: (character: Character) => void;
  onRelationshipSelect?: (
    source: Character,
    target: Character,
    relationship: Relationship
  ) => void;
}

export const CharacterNetworkContainer: React.FC<
  CharacterNetworkContainerProps
> = ({ network, width, height, onCharacterSelect, onRelationshipSelect }) => {
  const [config, setConfig] = useState<NetworkControlsConfig>({
    zoom: 1,
    layout: LayoutType.FORCE_DIRECTED,
    filter: [],
    showLabels: true,
    highlightMode: HighlightMode.NONE,
    grouping: GroupingStrategy.NONE,
  });

  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null
  );
  const [selectedRelationship, setSelectedRelationship] = useState<{
    source: Character;
    target: Character;
    relationship: Relationship;
  } | null>(null);

  useEffect(() => {
    // Reset selection when network changes
    setSelectedCharacter(null);
    setSelectedRelationship(null);
  }, [network]);

  const handleConfigChange = useCallback(
    (newConfig: Partial<NetworkControlsConfig>) => {
      setConfig(prev => ({ ...prev, ...newConfig }));
    },
    []
  );

  const handleReset = useCallback(() => {
    setConfig({
      zoom: 1,
      layout: LayoutType.FORCE_DIRECTED,
      filter: [],
      showLabels: true,
      highlightMode: HighlightMode.NONE,
      grouping: GroupingStrategy.NONE,
    });
    setSelectedCharacter(null);
    setSelectedRelationship(null);
  }, []);

  const handleExport = useCallback(
    async (format: 'png' | 'svg' | 'json') => {
      switch (format) {
        case 'png':
          await exportToPNG();
          break;
        case 'svg':
          await exportToSVG();
          break;
        case 'json':
          await exportToJSON();
          break;
      }
    },
    [network]
  );

  const handleCharacterSelect = useCallback(
    (character: Character) => {
      setSelectedCharacter(prev =>
        prev?.id === character.id ? null : character
      );
      if (onCharacterSelect) {
        onCharacterSelect(character);
      }
    },
    [onCharacterSelect]
  );

  const handleRelationshipSelect = useCallback(
    (source: Character, target: Character, relationship: Relationship) => {
      setSelectedRelationship(prev =>
        prev?.source.id === source.id && prev.target.id === target.id
          ? null
          : { source, target, relationship }
      );
      if (onRelationshipSelect) {
        onRelationshipSelect(source, target, relationship);
      }
    },
    [onRelationshipSelect]
  );

  const exportToPNG = async () => {
    const svg = document.querySelector('.network-container svg');
    if (!svg) {return;}

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {return;}

    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);

    await new Promise(resolve => {
      img.onload = () => {
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0);

        const link = document.createElement('a');
        link.download = 'character-network.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        resolve(null);
      };
    });
  };

  const exportToSVG = async () => {
    const svg = document.querySelector('.network-container svg');
    if (!svg) {return;}

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = 'character-network.svg';
    link.href = url;
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportToJSON = async () => {
    const data = {
      characters: Array.from(network.characters.entries()),
      relationships: Array.from(network.relationships.entries()).map(
        ([sourceId, relations]) => [sourceId, Array.from(relations.entries())]
      ),
      metrics: network.metrics,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = 'character-network.json';
    link.href = url;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="character-network-container">
      <div className="graph-container">
        <CharacterNetworkGraph
          network={network}
          width={width}
          height={height}
          onNodeSelect={handleCharacterSelect}
          onRelationshipSelect={handleRelationshipSelect}
        />
      </div>
      <div className="controls-container">
        <NetworkControls
          config={config}
          onConfigChange={handleConfigChange}
          onReset={handleReset}
          onExport={handleExport}
        />
      </div>

      <style jsx>{`
        .character-network-container {
          display: flex;
          gap: 1rem;
        }

        .graph-container {
          flex: 1;
          min-width: 0;
          background: #fff;
          border-radius: 4px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .controls-container {
          width: 300px;
          flex-shrink: 0;
        }

        @media (max-width: 1200px) {
          .character-network-container {
            flex-direction: column;
          }

          .controls-container {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

