import React from 'react';
import { DramaticaPattern } from '@/components/narrative/types/narrative';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Radar, Scatter } from 'react-chartjs-2';
import { DramaticaQuad } from '@/components/narrative/types/dramatica';
import { ErrorBoundary } from 'react-error-boundary';
import { LoaderIcon } from 'lucide-react';

interface PatternVisualizationProps {
  patterns: DramaticaPattern[];
  onPatternSelect?: (pattern: DramaticaPattern) => void;
}

const QuadrantView: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  const quadrantData = patterns.reduce((acc, pattern) => {
    const quad = pattern.characteristics.quad;
    acc[quad] = (acc[quad] || 0) + 1;
    return acc;
  }, {} as Record<DramaticaQuad, number>);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Dramatica Quadrants</h3>
      <div className="h-64">
        <Radar
          data={{
            labels: Object.keys(quadrantData),
            datasets: [{
              label: 'Pattern Distribution',
              data: Object.values(quadrantData),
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
  );
};

const ProgressionTimeline: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Pattern Progression</h3>
      <div className="h-64">
        <Line
          data={{
            labels: ['Setup', 'Complication', 'Crisis', 'Resolution'],
            datasets: patterns.map(pattern => ({
              label: pattern.type,
              data: pattern.progression.map(p => p.value),
              borderColor: getPatternColor(pattern.type),
              tension: 0.4,
              fill: false
            }))
          }}
          options={{
            responsive: true,
            interaction: {
              mode: 'index',
              intersect: false
            },
            scales: {
              y: { 
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Pattern Intensity'
                }
              }
            }
          }}
        />
      </div>
    </div>
  );
};

const PatternRelationships: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  const relationships = calculatePatternRelationships(patterns);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Pattern Relationships</h3>
      <div className="h-64">
        <Scatter
          data={{
            datasets: relationships.map(rel => ({
              label: `${rel.source} → ${rel.target}`,
              data: [{
                x: rel.similarity,
                y: rel.impact
              }],
              backgroundColor: getPatternColor(rel.source)
            }))
          }}
          options={{
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Pattern Similarity'
                }
              },
              y: {
                title: {
                  display: true,
                  text: 'Story Impact'
                }
              }
            }
          }}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        {relationships.map((rel, index) => (
          <motion.div
            key={index}
            className="p-2 bg-gray-50 rounded text-xs"
            whileHover={{ scale: 1.02 }}
          >
            <div className="font-medium">
              {rel.source} → {rel.target}
            </div>
            <div className="text-gray-500 mt-1">
              Similarity: {(rel.similarity * 100).toFixed(0)}%
              <br />
              Impact: {(rel.impact * 100).toFixed(0)}%
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

interface PatternRelationship {
  source: string;
  target: string;
  similarity: number;
  impact: number;
}

const calculatePatternRelationships = (patterns: DramaticaPattern[]): PatternRelationship[] => {
  const relationships: PatternRelationship[] = [];

  for (let i = 0; i < patterns.length; i++) {
    for (let j = i + 1; j < patterns.length; j++) {
      const source = patterns[i];
      const target = patterns[j];

      relationships.push({
        source: source.type,
        target: target.type,
        similarity: calculatePatternSimilarity(source, target),
        impact: calculateCombinedImpact(source, target)
      });
    }
  }

  return relationships;
};

const calculatePatternSimilarity = (a: DramaticaPattern, b: DramaticaPattern): number => {
  const metrics = [
    // Element overlap
    calculateSetOverlap(a.elements, b.elements),
    // Throughline impact similarity
    calculateObjectSimilarity(a.throughlineImpact, b.throughlineImpact),
    // Characteristic similarity
    calculateCharacteristicSimilarity(a.characteristics, b.characteristics)
  ];

  return metrics.reduce((acc, val) => acc + val, 0) / metrics.length;
};

const calculateSetOverlap = (a: string[], b: string[]): number => {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return intersection.size / union.size;
};

const calculateObjectSimilarity = (a: Record<string, number>, b: Record<string, number>): number => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let similarity = 0;

  keys.forEach(key => {
    const valA = a[key] || 0;
    const valB = b[key] || 0;
    similarity += 1 - Math.abs(valA - valB);
  });

  return similarity / keys.size;
};

const getPatternColor = (type: string): string => {
  const colors = {
    Problem: 'rgb(239, 68, 68)',
    Solution: 'rgb(34, 197, 94)',
    Symptom: 'rgb(234, 179, 8)',
    Response: 'rgb(59, 130, 246)',
    Catalyst: 'rgb(168, 85, 247)',
    Inhibitor: 'rgb(236, 72, 153)'
  };
  return colors[type as keyof typeof colors] || 'rgb(156, 163, 175)';
};

const PatternDynamics: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Pattern Dynamics</h3>
      <div className="grid grid-cols-2 gap-4">
        <IntensityDistribution patterns={patterns} />
        <ComplexityTrends patterns={patterns} />
      </div>
    </div>
  );
};

const IntensityDistribution: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  const intensityData = patterns.map(p => ({
    x: p.characteristics.intensity,
    y: p.characteristics.throughlineAlignment,
    r: p.characteristics.complexity * 10,
    label: p.type
  }));

  return (
    <div>
      <h4 className="text-xs font-medium mb-2">Intensity vs Alignment</h4>
      <div className="h-48">
        <Scatter
          data={{
            datasets: [{
              label: 'Pattern Distribution',
              data: intensityData,
              backgroundColor: intensityData.map(d => 
                getPatternColor(d.label)
              )
            }]
          }}
          options={{
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Intensity'
                }
              },
              y: {
                title: {
                  display: true,
                  text: 'Throughline Alignment'
                }
              }
            }
          }}
        />
      </div>
    </div>
  );
};

const ComplexityTrends: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  const sortedPatterns = [...patterns].sort((a, b) => 
    b.characteristics.complexity - a.characteristics.complexity
  );

  return (
    <div>
      <h4 className="text-xs font-medium mb-2">Complexity Distribution</h4>
      <div className="space-y-2">
        {sortedPatterns.map(pattern => (
          <div key={pattern.type} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>{pattern.type}</span>
              <span>{(pattern.characteristics.complexity * 100).toFixed(0)}%</span>
            </div>
            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full"
                style={{ 
                  backgroundColor: getPatternColor(pattern.type),
                  width: `${pattern.characteristics.complexity * 100}%`
                }}
                initial={{ width: 0 }}
                animate={{ width: `${pattern.characteristics.complexity * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PatternInteractions: React.FC<{ patterns: DramaticaPattern[] }> = ({ patterns }) => {
  const interactions = calculatePatternInteractions(patterns);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Pattern Interactions</h3>
      <div className="grid grid-cols-3 gap-4">
        {interactions.map((interaction, index) => (
          <motion.div
            key={index}
            className="p-3 bg-gray-50 rounded-lg"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-xs font-medium">
              {interaction.patterns.join(' + ')}
            </div>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-xs">
                <span>Synergy</span>
                <span>{(interaction.synergy * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Impact</span>
                <span>{(interaction.impact * 100).toFixed(0)}%</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {interaction.effect}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

interface PatternInteraction {
  patterns: string[];
  synergy: number;
  impact: number;
  effect: string;
}

const calculatePatternInteractions = (patterns: DramaticaPattern[]): PatternInteraction[] => {
  // Implementation of pattern interaction calculation
  return [];
};

const calculateCharacteristicSimilarity = (
  a: DramaticaPattern['characteristics'],
  b: DramaticaPattern['characteristics']
): number => {
  const metrics = [
    1 - Math.abs(a.intensity - b.intensity),
    1 - Math.abs(a.complexity - b.complexity),
    1 - Math.abs(a.resolution - b.resolution),
    1 - Math.abs(a.throughlineAlignment - b.throughlineAlignment),
    a.dramaticFunction === b.dramaticFunction ? 1 : 0,
    a.quad === b.quad ? 1 : 0
  ];

  return metrics.reduce((acc, val) => acc + val, 0) / metrics.length;
};

const calculateCombinedImpact = (a: DramaticaPattern, b: DramaticaPattern): number => {
  const throughlineOverlap = calculateObjectSimilarity(
    a.throughlineImpact,
    b.throughlineImpact
  );
  
  const characteristicAlignment = calculateCharacteristicSimilarity(
    a.characteristics,
    b.characteristics
  );

  return (throughlineOverlap + characteristicAlignment) / 2;
};

export const PatternVisualization: React.FC<PatternVisualizationProps> = ({
  patterns,
  onPatternSelect
}) => {
  return (
    <div className="space-y-6">
      <QuadrantView patterns={patterns} />
      <ProgressionTimeline patterns={patterns} />
      <PatternDynamics patterns={patterns} />
      <PatternRelationships patterns={patterns} />
      <PatternInteractions patterns={patterns} />
    </div>
  );
};
