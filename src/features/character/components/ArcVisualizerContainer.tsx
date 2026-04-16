import React, { useMemo, useState } from 'react';
import { AnalysisResult, CharacterArc } from '../services/characterAnalysis.js';
import { ArcVisualizer } from './ArcVisualizer.js';

interface ArcVisualizerContainerProps {
  characterArcs: AnalysisResult;
  onPointSelect?: (characterId: string, point: CharacterArc['points'][0]) => void;
  className?: string;
  theme?: 'light' | 'dark';
}

export const ArcVisualizerContainer: React.FC<ArcVisualizerContainerProps> = ({
  characterArcs,
  onPointSelect,
  className = '',
  theme = 'light',
}) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>();
  const [showMetrics, setShowMetrics] = useState(true);

  // Memoize character list
  const characters = useMemo(() => {
    return Array.from(characterArcs.arcs.entries()).map(([id, arc]) => ({
      id,
      name: id,
      development: arc.development,
    }));
  }, [characterArcs]);

  // Handle character selection
  const handleCharacterSelect = (characterId: string) => {
    setSelectedCharacterId(characterId === selectedCharacterId ? undefined : characterId);
  };

  // Handle point click
  const handlePointClick = (characterId: string, pointIndex: number) => {
    const arc = characterArcs.arcs.get(characterId);
    if (arc && onPointSelect) {
      onPointSelect(characterId, arc.points[pointIndex]);
    }
  };

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Controls */}
      <div className="flex justify-between items-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="flex gap-4 items-center">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Character Arcs</h3>
          <button
            onClick={() => setShowMetrics(!showMetrics)}
            className="px-3 py-1 text-sm rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors"
          >
            {showMetrics ? 'Hide Metrics' : 'Show Metrics'}
          </button>
        </div>
        <div className="flex gap-2">
          {characters.map(char => (
            <button
              key={char.id}
              onClick={() => handleCharacterSelect(char.id)}
              className={`px-4 py-2 rounded-md transition-colors ${
                selectedCharacterId === char.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {char.name}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Panel */}
      {showMetrics && (
        <div className="grid grid-cols-4 gap-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <MetricCard
            label="Average Growth"
            value={characterArcs.metrics.averageGrowth}
            format="percentage"
          />
          <MetricCard
            label="Relationship Density"
            value={characterArcs.metrics.relationshipDensity}
            format="percentage"
          />
          <MetricCard
            label="Arc Completion"
            value={characterArcs.metrics.arcCompletion}
            format="percentage"
          />
          <MetricCard
            label="Overall Confidence"
            value={characterArcs.metrics.overallConfidence}
            format="percentage"
          />
        </div>
      )}

      {/* Issues Panel */}
      {characterArcs.issues.length > 0 && (
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <h4 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-2">Issues</h4>
          <div className="space-y-2">
            {characterArcs.issues.map((issue, index) => (
              <div
                key={index}
                className={`p-3 rounded-md ${
                  issue.severity === 'error'
                    ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                    : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                }`}
              >
                <p className="font-medium">{issue.message}</p>
                <ul className="mt-1 list-disc list-inside text-sm">
                  {issue.suggestions.map((suggestion, i) => (
                    <li key={i}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visualization */}
      <div className="h-[500px] bg-white dark:bg-gray-900 rounded-lg p-4">
        <ArcVisualizer
          characterArcs={characterArcs}
          selectedCharacterId={selectedCharacterId}
          onPointClick={handlePointClick}
          theme={theme}
        />
      </div>

      {/* Selected Character Details */}
      {selectedCharacterId && (
        <CharacterDetails arc={characterArcs.arcs.get(selectedCharacterId)!} theme={theme} />
      )}
    </div>
  );
};

interface MetricCardProps {
  label: string;
  value: number;
  format?: 'percentage' | 'number';
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, format = 'number' }) => (
  <div className="p-3 bg-white dark:bg-gray-900 rounded-lg">
    <div className="text-sm text-gray-600 dark:text-gray-400">{label}</div>
    <div className="text-xl font-semibold text-gray-800 dark:text-gray-200">
      {format === 'percentage' ? `${(value * 100).toFixed(1)}%` : value.toFixed(2)}
    </div>
  </div>
);

interface CharacterDetailsProps {
  arc: CharacterArc;
  theme: 'light' | 'dark';
}

const CharacterDetails: React.FC<CharacterDetailsProps> = ({ arc, theme }) => (
  <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
    <h4 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-4">
      Character Development
    </h4>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
          Starting State
        </h5>
        <p className="text-gray-800 dark:text-gray-200">
          {arc.development.startingState.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {arc.development.startingState.dramaticaElements.map((element, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
            >
              {element}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Ending State</h5>
        <p className="text-gray-800 dark:text-gray-200">
          {arc.development.endingState.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {arc.development.endingState.dramaticaElements.map((element, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs rounded-full bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
            >
              {element}
            </span>
          ))}
        </div>
      </div>
    </div>

    {/* Relationships */}
    {arc.relationships.length > 0 && (
      <div className="mt-4">
        <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Relationships</h5>
        <div className="grid grid-cols-2 gap-4">
          {arc.relationships.map(rel => (
            <div key={rel.targetCharacterId} className="p-3 bg-white dark:bg-gray-900 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {rel.targetCharacterId}
                </span>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    rel.type === 'ally'
                      ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                      : rel.type === 'opponent'
                      ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                      : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                  }`}
                >
                  {rel.type}
                </span>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Strength: {(rel.strength * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
