import React, { useState } from 'react';
import { AnalysisResult } from '../services/characterAnalysis.js';
import { DevelopmentTracker } from './DevelopmentTracker.js';

interface DevelopmentTrackerContainerProps {
  characterArcs: AnalysisResult;
  className?: string;
  theme?: 'light' | 'dark';
}

export const DevelopmentTrackerContainer: React.FC<DevelopmentTrackerContainerProps> = ({
  characterArcs,
  className = '',
  theme = 'light',
}) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>();
  const [selectedPointIndex, setSelectedPointIndex] = useState<number>();

  // Handle character point selection
  const handlePointSelect = (characterId: string, pointIndex: number) => {
    setSelectedCharacterId(characterId);
    setSelectedPointIndex(pointIndex);
  };

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="flex gap-4 items-center">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">
            Character Development
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {characterArcs.arcs.size} Characters • {calculateTotalPoints(characterArcs)} Points
          </div>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedCharacterId || ''}
            onChange={e => setSelectedCharacterId(e.target.value || undefined)}
            className="px-3 py-1 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600"
          >
            <option value="">All Characters</option>
            {Array.from(characterArcs.arcs.keys()).map(id => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Development Tracker */}
      <DevelopmentTracker
        characterArcs={characterArcs}
        selectedCharacterId={selectedCharacterId}
        onPointSelect={handlePointSelect}
        theme={theme}
      />

      {/* Selected Point Details */}
      {selectedCharacterId && selectedPointIndex !== undefined && (
        <PointDetails
          arc={characterArcs.arcs.get(selectedCharacterId)!}
          pointIndex={selectedPointIndex}
          theme={theme}
          onClose={() => setSelectedPointIndex(undefined)}
        />
      )}

      {/* Development Summary */}
      <DevelopmentSummary characterArcs={characterArcs} theme={theme} />
    </div>
  );
};

interface PointDetailsProps {
  arc: AnalysisResult['arcs'] extends Map<string, infer T> ? T : never;
  pointIndex: number;
  theme: 'light' | 'dark';
  onClose: () => void;
}

const PointDetails: React.FC<PointDetailsProps> = ({ arc, pointIndex, theme, onClose }) => {
  const point = arc.points[pointIndex];
  const previousPoint = pointIndex > 0 ? arc.points[pointIndex - 1] : null;

  return (
    <div className="p-4 bg-white dark:bg-gray-900 rounded-lg">
      <div className="flex justify-between items-start mb-4">
        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Point Details</h4>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Current Point
          </h5>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Type:</span>
              <span className="text-gray-800 dark:text-gray-200 capitalize">{point.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Position:</span>
              <span className="text-gray-800 dark:text-gray-200">{point.position}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Confidence:</span>
              <span className="text-gray-800 dark:text-gray-200">
                {(point.confidence * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {previousPoint && (
          <div>
            <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Changes from Previous
            </h5>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Growth:</span>
                <span
                  className={`${
                    point.confidence > previousPoint.confidence
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {((point.confidence - previousPoint.confidence) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">New Elements:</span>
                <span className="text-gray-800 dark:text-gray-200">
                  {
                    (point.dramaticaElements || []).filter(
                      el => !previousPoint.dramaticaElements?.some(prev => prev.name === el.name)
                    ).length
                  }
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Description</h5>
        <p className="text-gray-800 dark:text-gray-200">{point.description}</p>
      </div>

      {point.dramaticaElements && point.dramaticaElements.length > 0 && (
        <div className="mt-4">
          <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Dramatica Elements
          </h5>
          <div className="flex flex-wrap gap-2">
            {point.dramaticaElements.map((element, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
              >
                {element.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface DevelopmentSummaryProps {
  characterArcs: AnalysisResult;
  theme: 'light' | 'dark';
}

const DevelopmentSummary: React.FC<DevelopmentSummaryProps> = ({ characterArcs, theme }) => {
  const summary = calculateDevelopmentSummary(characterArcs);

  return (
    <div className="p-4 bg-white dark:bg-gray-900 rounded-lg">
      <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
        Development Summary
      </h4>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Character Types
          </h5>
          <div className="space-y-2">
            {Object.entries(summary.characterTypes).map(([type, count]) => (
              <div key={type} className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400 capitalize">{type}:</span>
                <span className="text-gray-800 dark:text-gray-200">{count}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Development Stats
          </h5>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Average Growth:</span>
              <span className="text-gray-800 dark:text-gray-200">
                {(summary.averageGrowth * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Complete Arcs:</span>
              <span className="text-gray-800 dark:text-gray-200">
                {summary.completeArcs}/{characterArcs.arcs.size}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Average Points:</span>
              <span className="text-gray-800 dark:text-gray-200">
                {summary.averagePoints.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Utility functions
function calculateTotalPoints(characterArcs: AnalysisResult): number {
  return Array.from(characterArcs.arcs.values()).reduce((sum, arc) => sum + arc.points.length, 0);
}

function calculateDevelopmentSummary(characterArcs: AnalysisResult) {
  const arcs = Array.from(characterArcs.arcs.values());

  // Calculate character types
  const characterTypes = arcs.reduce((types, arc) => {
    const type = arc.points.some(point =>
      point.dramaticaElements?.some(el =>
        ['protagonist', 'main character', 'hero'].includes(el.name.toLowerCase())
      )
    )
      ? 'protagonist'
      : arc.points.some(point =>
          point.dramaticaElements?.some(el =>
            ['antagonist', 'impact character', 'villain'].includes(el.name.toLowerCase())
          )
        )
      ? 'antagonist'
      : 'supporting';
    types[type] = (types[type] || 0) + 1;
    return types;
  }, {} as Record<string, number>);

  return {
    characterTypes,
    averageGrowth:
      arcs.reduce((sum, arc) => sum + arc.development.growth, 0) / characterArcs.arcs.size,
    completeArcs: arcs.filter(arc => arc.development.resolution).length,
    averagePoints: arcs.reduce((sum, arc) => sum + arc.points.length, 0) / characterArcs.arcs.size,
  };
}
