import React, { useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Network, Options } from 'vis-network/standalone';
import { AnalysisResult, CharacterArc } from '../services/characterAnalysis.js';

interface CharacterNetworkProps {
  characterArcs: AnalysisResult;
  selectedCharacterId?: string;
  onCharacterSelect?: (characterId: string) => void;
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
}

interface NetworkNode {
  id: string;
  label: string;
  title: string;
  value: number;
  group?: string;
}

interface NetworkEdge {
  from: string;
  to: string;
  label: string;
  width: number;
  color: string;
  title: string;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  characterArcs,
  selectedCharacterId,
  onCharacterSelect,
  width = 800,
  height = 400,
  theme = 'light',
}) => {
  const networkRef = useRef<HTMLDivElement>(null);
  const networkInstance = useRef<Network>();

  useEffect(() => {
    if (!networkRef.current) {
      return;
    }

    // Create network data
    const { nodes, edges } = createNetworkData(characterArcs, theme);

    // Configure network options
    const options = createNetworkOptions(theme);

    // Initialize network
    networkInstance.current = new Network(networkRef.current, { nodes, edges }, options);

    // Set up event handlers
    networkInstance.current.on('selectNode', params => {
      if (onCharacterSelect && params.nodes.length > 0) {
        onCharacterSelect(params.nodes[0]);
      }
    });

    // Select character if specified
    if (selectedCharacterId) {
      networkInstance.current.selectNodes([selectedCharacterId]);
    }

    // Cleanup on unmount
    return () => {
      if (networkInstance.current) {
        networkInstance.current.destroy();
      }
    };
  }, [characterArcs, selectedCharacterId, theme, onCharacterSelect]);

  return (
    <div
      ref={networkRef}
      style={{
        width,
        height,
        background: theme === 'dark' ? '#1A202C' : '#FFFFFF',
        borderRadius: '0.5rem',
      }}
    />
  );
};

function createNetworkData(characterArcs: AnalysisResult, theme: 'light' | 'dark') {
  const nodes = new DataSet<NetworkNode>();
  const edges = new DataSet<NetworkEdge>();

  // Create nodes for each character
  characterArcs.arcs.forEach((arc, characterId) => {
    nodes.add({
      id: characterId,
      label: characterId,
      title: generateCharacterTooltip(arc),
      value: calculateCharacterValue(arc),
      group: determineCharacterGroup(arc),
    });

    // Create edges for relationships
    arc.relationships.forEach(rel => {
      edges.add({
        from: characterId,
        to: rel.targetCharacterId,
        label: rel.type,
        width: Math.max(1, rel.strength * 5),
        color: getRelationshipColor(rel.type, theme),
        title: generateRelationshipTooltip(rel),
      });
    });
  });

  return { nodes, edges };
}

function createNetworkOptions(theme: 'light' | 'dark'): Options {
  const isDark = theme === 'dark';

  return {
    nodes: {
      shape: 'circle',
      font: {
        color: isDark ? '#E2E8F0' : '#2D3748',
        size: 16,
      },
      borderWidth: 2,
      shadow: true,
      color: {
        background: isDark ? '#2D3748' : '#EDF2F7',
        border: isDark ? '#4A5568' : '#CBD5E0',
        highlight: {
          background: isDark ? '#4A5568' : '#BEE3F8',
          border: isDark ? '#63B3ED' : '#3182CE',
        },
      },
    },
    edges: {
      font: {
        color: isDark ? '#A0AEC0' : '#4A5568',
        size: 12,
      },
      smooth: {
        type: 'continuous',
      },
      shadow: true,
    },
    physics: {
      barnesHut: {
        gravitationalConstant: -2000,
        centralGravity: 0.3,
        springLength: 150,
      },
      stabilization: {
        iterations: 2500,
      },
    },
    interaction: {
      hover: true,
      tooltipDelay: 200,
    },
    groups: {
      protagonist: {
        color: {
          background: isDark ? '#9AE6B4' : '#48BB78',
          border: isDark ? '#48BB78' : '#2F855A',
        },
      },
      antagonist: {
        color: {
          background: isDark ? '#FEB2B2' : '#F56565',
          border: isDark ? '#F56565' : '#C53030',
        },
      },
      supporting: {
        color: {
          background: isDark ? '#90CDF4' : '#4299E1',
          border: isDark ? '#4299E1' : '#2B6CB0',
        },
      },
    },
  };
}

function calculateCharacterValue(arc: CharacterArc): number {
  // Calculate node size based on character importance
  const baseSize = 10;
  const relationshipFactor = arc.relationships.length * 2;
  const developmentFactor = arc.development.growth * 5;
  const pointsFactor = arc.points.length;

  return baseSize + relationshipFactor + developmentFactor + pointsFactor;
}

function determineCharacterGroup(arc: CharacterArc): string {
  // Determine character group based on role and relationships
  const isProtagonist = arc.points.some(point =>
    point.dramaticaElements.some(el =>
      ['protagonist', 'main character', 'hero'].includes(el.toLowerCase())
    )
  );

  const isAntagonist = arc.points.some(point =>
    point.dramaticaElements.some(el =>
      ['antagonist', 'impact character', 'villain'].includes(el.toLowerCase())
    )
  );

  return isProtagonist ? 'protagonist' : isAntagonist ? 'antagonist' : 'supporting';
}

function getRelationshipColor(type: string, theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (type) {
    case 'ally':
      return isDark ? '#48BB78' : '#38A169';
    case 'opponent':
      return isDark ? '#F56565' : '#E53E3E';
    case 'mentor':
      return isDark ? '#805AD5' : '#6B46C1';
    case 'student':
      return isDark ? '#4299E1' : '#3182CE';
    default:
      return isDark ? '#A0AEC0' : '#718096';
  }
}

function generateCharacterTooltip(arc: CharacterArc): string {
  return `
    <div style="max-width: 300px; padding: 8px;">
      <h3 style="margin: 0 0 8px 0;">${arc.characterId}</h3>
      <p style="margin: 4px 0;">Development: ${(arc.development.growth * 100).toFixed(1)}%</p>
      <p style="margin: 4px 0;">Relationships: ${arc.relationships.length}</p>
      <p style="margin: 4px 0;">Arc Points: ${arc.points.length}</p>
      ${
        arc.points.some(p => p.type === 'resolution')
          ? '<p style="margin: 4px 0; color: #48BB78;">✓ Complete Arc</p>'
          : '<p style="margin: 4px 0; color: #F56565;">✗ Incomplete Arc</p>'
      }
    </div>
  `;
}

function generateRelationshipTooltip(relationship: CharacterArc['relationships'][0]): string {
  return `
    <div style="max-width: 300px; padding: 8px;">
      <h3 style="margin: 0 0 8px 0;">${relationship.type}</h3>
      <p style="margin: 4px 0;">Strength: ${(relationship.strength * 100).toFixed(1)}%</p>
      <p style="margin: 4px 0;">Development: ${relationship.development}%</p>
    </div>
  `;
}
