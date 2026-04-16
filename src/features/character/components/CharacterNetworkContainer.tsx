import React, { useState } from 'react';
import { AnalysisResult } from '../services/characterAnalysis.js';
import { CharacterNetwork } from './CharacterNetwork.js';

interface CharacterNetworkContainerProps {
  characterArcs: AnalysisResult;
  className?: string;
  theme?: 'light' | 'dark';
}

export const CharacterNetworkContainer: React.FC<CharacterNetworkContainerProps> = ({
  characterArcs,
  className = '',
  theme = 'light',
}) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>();
  const [showDetails, setShowDetails] = useState(true);

  // Handle character selection
  const handleCharacterSelect = (characterId: string) => {
    setSelectedCharacterId(characterId === selectedCharacterId ? undefined : characterId);
  };

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Controls */}
      <div className="flex justify-between items-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="flex gap-4 items-center">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">
            Character Network
          </h3>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="px-3 py-1 text-sm rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors"
          >
            {showDetails ? 'Hide Details' : 'Show Details'}
          </button>
        </div>
      </div>

      {/* Network Visualization */}
      <div className="h-[600px] bg-white dark:bg-gray-900 rounded-lg p-4">
        <CharacterNetwork
          characterArcs={characterArcs}
          selectedCharacterId={selectedCharacterId}
          onCharacterSelect={handleCharacterSelect}
          theme={theme}
          height={showDetails ? 400 : 600}
        />
      </div>

      {/* Network Statistics */}
      {showDetails && (
        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <StatCard
            label="Network Density"
            value={calculateNetworkDensity(characterArcs)}
            format="percentage"
          />
          <StatCard
            label="Average Relationships"
            value={calculateAverageRelationships(characterArcs)}
            format="number"
          />
          <StatCard
            label="Relationship Types"
            value={calculateRelationshipTypes(characterArcs)}
            format="distribution"
          />
        </div>
      )}

      {/* Selected Character Details */}
      {showDetails && selectedCharacterId && (
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <CharacterDetails arc={characterArcs.arcs.get(selectedCharacterId)!} theme={theme} />
        </div>
      )}
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: number | { [key: string]: number };
  format: 'percentage' | 'number' | 'distribution';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, format }) => (
  <div className="p-3 bg-white dark:bg-gray-900 rounded-lg">
    <div className="text-sm text-gray-600 dark:text-gray-400">{label}</div>
    {format === 'distribution' ? (
      <div className="mt-2">
        {Object.entries(value as { [key: string]: number }).map(([type, count]) => (
          <div key={type} className="flex justify-between items-center text-sm">
            <span className="text-gray-700 dark:text-gray-300 capitalize">{type}</span>
            <span className="text-gray-500 dark:text-gray-400">{count}</span>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-xl font-semibold text-gray-800 dark:text-gray-200">
        {format === 'percentage'
          ? `${((value as number) * 100).toFixed(1)}%`
          : (value as number).toFixed(1)}
      </div>
    )}
  </div>
);

interface CharacterDetailsProps {
  arc: AnalysisResult['arcs'] extends Map<string, infer T> ? T : never;
  theme: 'light' | 'dark';
}

const CharacterDetails: React.FC<CharacterDetailsProps> = ({ arc, theme }) => (
  <div className="space-y-4">
    <h4 className="text-md font-semibold text-gray-700 dark:text-gray-200">
      Character Relationships
    </h4>
    <div className="grid grid-cols-2 gap-4">
      {arc.relationships.map(rel => (
        <div
          key={rel.targetCharacterId}
          className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-gray-800 dark:text-gray-200">
              {rel.targetCharacterId}
            </span>
            <span className={`px-2 py-1 text-xs rounded-full ${getRelationshipStyle(rel.type)}`}>
              {rel.type}
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <div>Strength: {(rel.strength * 100).toFixed(0)}%</div>
            <div>Development: {rel.development}%</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Utility functions
function calculateNetworkDensity(characterArcs: AnalysisResult): number {
  const n = characterArcs.arcs.size;
  if (n <= 1) {
    return 0;
  }

  const maxEdges = (n * (n - 1)) / 2;
  const actualEdges = Array.from(characterArcs.arcs.values()).reduce(
    (sum, arc) => sum + arc.relationships.length,
    0
  );

  return actualEdges / maxEdges / 2; // Divide by 2 because relationships are counted twice
}

function calculateAverageRelationships(characterArcs: AnalysisResult): number {
  return (
    Array.from(characterArcs.arcs.values()).reduce(
      (sum, arc) => sum + arc.relationships.length,
      0
    ) / characterArcs.arcs.size
  );
}

function calculateRelationshipTypes(characterArcs: AnalysisResult): { [key: string]: number } {
  const types: { [key: string]: number } = {};

  Array.from(characterArcs.arcs.values()).forEach(arc => {
    arc.relationships.forEach(rel => {
      types[rel.type] = (types[rel.type] || 0) + 1;
    });
  });

  return types;
}

function getRelationshipStyle(type: string): string {
  switch (type) {
    case 'ally':
      return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
    case 'opponent':
      return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
    case 'mentor':
      return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200';
    case 'student':
      return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
    default:
      return 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200';
  }
}
