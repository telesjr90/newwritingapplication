import React from 'react';
import { NarrativeAnalysis } from '@/components/narrative/types/narrative';
import { LineChart, RadarChart } from 'react-chartjs-2';
import { motion } from 'framer-motion';

interface StoryEngineMetrics {
  throughlineBalance: Record<string, number>;
  dramaticaQuadrants: Record<string, number>;
  storyPoints: Record<string, number>;
  characterDynamics: Record<string, number>;
}

interface ThroughlineData {
  quad: 'Universe' | 'Mind' | 'Physics' | 'Psychology';
  domain: string;
  concern: string;
  issue: string;
  problem: string;
  solution: string;
  progression: Array<{
    phase: string;
    value: number;
    signpost: string;
  }>;
}

interface CharacterArcMetrics {
  throughlineAlignment: number;
  dramaticFunction: {
    strength: number;
    consistency: number;
  };
  relationships: {
    influence: number;
    tension: number;
    development: number[];
  };
  progression: {
    phase: string;
    growth: number;
    change: number;
    impact: number;
  }[];
}

const ThroughlineBalance: React.FC<{ analysis: NarrativeAnalysis }> = ({ analysis }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Throughline Balance</h3>
      <div className="grid grid-cols-2 gap-4">
        {Object.entries(analysis.throughlines).map(([key, throughline]) => (
          <div key={key} className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">{key}</span>
              <span className="text-xs text-gray-500">{throughline.quad}</span>
            </div>
            <div className="h-32">
              <LineChart
                data={{
                  labels: throughline.progression.map(p => p.phase),
                  datasets: [{
                    label: 'Progression',
                    data: throughline.progression.map(p => p.value),
                    borderColor: getQuadColor(throughline.quad),
                    tension: 0.4
                  }]
                }}
                options={{
                  responsive: true,
                  scales: {
                    y: { beginAtZero: true }
                  }
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StoryPointProgress: React.FC<{ analysis: NarrativeAnalysis }> = ({ analysis }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Story Points</h3>
      <div className="grid grid-cols-3 gap-4">
        {Object.entries(analysis.storyPoints).map(([point, data]) => (
          <motion.div
            key={point}
            className="bg-white p-4 rounded-lg shadow-sm"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-sm font-medium mb-2">{point}</div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${data.progress * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-500">
                {(data.progress * 100).toFixed(0)}%
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const CharacterDynamics: React.FC<{ analysis: NarrativeAnalysis }> = ({ analysis }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Character Dynamics</h3>
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h4 className="text-sm font-medium mb-4">Archetype Distribution</h4>
          <div className="h-64">
            <RadarChart
              data={{
                labels: ['Protagonist', 'Antagonist', 'Guardian', 'Contagonist', 'Reason', 'Emotion'],
                datasets: [{
                  label: 'Strength',
                  data: analysis.characters.map(c => c.archetypeStrength),
                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                  borderColor: 'rgb(59, 130, 246)'
                }]
              }}
              options={{
                scales: {
                  r: { beginAtZero: true }
                }
              }}
            />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h4 className="text-sm font-medium mb-4">Character Relationships</h4>
          <div className="space-y-3">
            {analysis.characters.map(character => (
              <div key={character.id} className="flex items-center gap-2">
                <div className="w-24 text-sm truncate">{character.name}</div>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${character.relationshipStrength * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CharacterArcTracking: React.FC<{ 
  analysis: NarrativeAnalysis;
  onMetricsUpdate?: (metrics: Record<string, CharacterArcMetrics>) => void;
}> = ({ analysis, onMetricsUpdate }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Character Arc Progression</h3>
      <div className="grid grid-cols-2 gap-6">
        {analysis.characters.map(character => (
          <div key={character.id} className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-medium">{character.name}</h4>
              <span className="text-xs text-gray-500">
                {character.dramaticFunction}
              </span>
            </div>

            {/* Arc Progression Chart */}
            <div className="h-32 mb-4">
              <LineChart
                data={{
                  labels: character.progression.map(p => p.phase),
                  datasets: [
                    {
                      label: 'Growth',
                      data: character.progression.map(p => p.growth),
                      borderColor: 'rgb(59, 130, 246)',
                      tension: 0.4
                    },
                    {
                      label: 'Change',
                      data: character.progression.map(p => p.change),
                      borderColor: 'rgb(234, 88, 12)',
                      tension: 0.4
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  scales: {
                    y: { beginAtZero: true }
                  }
                }}
              />
            </div>

            {/* Throughline Alignment */}
            <div className="space-y-2">
              <div className="text-xs text-gray-500">Throughline Alignment</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${character.throughlineAlignment * 100}%` }}
                  />
                </div>
                <span className="text-xs">
                  {(character.throughlineAlignment * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Relationship Impact */}
            <div className="mt-4">
              <div className="text-xs text-gray-500 mb-2">Relationship Impact</div>
              <div className="grid grid-cols-2 gap-2">
                {character.relationships.map(rel => (
                  <div key={rel.characterId} className="text-xs flex items-center gap-1">
                    <div 
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: getRelationshipColor(rel.type) }}
                    />
                    <span className="truncate">{rel.characterName}</span>
                    <span className="text-gray-500">
                      {(rel.influence * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const getQuadColor = (quad: ThroughlineData['quad']): string => {
  const colors = {
    Universe: 'rgb(239, 68, 68)',
    Mind: 'rgb(59, 130, 246)',
    Physics: 'rgb(34, 197, 94)',
    Psychology: 'rgb(168, 85, 247)'
  };
  return colors[quad];
};

const getRelationshipColor = (type: string): string => {
  const colors = {
    ally: 'rgb(34, 197, 94)',
    rival: 'rgb(239, 68, 68)',
    mentor: 'rgb(59, 130, 246)',
    student: 'rgb(168, 85, 247)',
    family: 'rgb(234, 88, 12)'
  };
  return colors[type as keyof typeof colors] || 'rgb(156, 163, 175)';
};

export const StoryEngine: React.FC<{
  analysis: NarrativeAnalysis;
  onMetricsUpdate?: (metrics: StoryEngineMetrics) => void;
}> = ({ analysis, onMetricsUpdate }) => {
  return (
    <div className="space-y-6">
      <ThroughlineBalance analysis={analysis} />
      <StoryPointProgress analysis={analysis} />
      <CharacterDynamics analysis={analysis} />
      <CharacterArcTracking analysis={analysis} />
    </div>
  );
}; 
